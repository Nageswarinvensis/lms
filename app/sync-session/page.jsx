'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'

export default function SyncSessionPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { refreshSession } = useAuth()
  const [status, setStatus] = useState('Processing SSO...')

  useEffect(() => {
    let isProcessing = false
    
    const handleSSO = async () => {
      // Prevent multiple executions
      if (isProcessing) {
        console.log('⚠️ [LMS] SSO already processing, skipping...')
        return
      }
      isProcessing = true
      
      try {
        // Get SSO parameters from URL (simple approach for testing)
        const sso = searchParams.get('sso')
        const email = searchParams.get('email')
        const name = searchParams.get('name')
        const domain = searchParams.get('domain') // Critical: tenant domain
        const token = searchParams.get('token')
        const userId = searchParams.get('userId')

        if (!sso || !email || !domain) {
          console.error('❌ [LMS] Missing SSO parameters:', { sso, email, domain })
          setStatus('Missing SSO parameters. Redirecting to login...')
          setTimeout(() => {
            window.location.href = '/login'
          }, 2000)
          return
        }

        console.log('🔵 [LMS] SSO sync received:', { email, domain, userId })

        // Create session data with tenant context
        const sessionData = {
          id: userId || '1',
          email: email,
          name: decodeURIComponent(name || ''),
          token: token || `temp_token_${userId}_${Date.now()}`,
          tenantDomain: domain, // Store tenant domain
          loginTime: new Date().toISOString(),
        }

        // Store tenant-specific session
        const sessionKey = `lms_session_${domain}`
        localStorage.setItem(sessionKey, JSON.stringify(sessionData))
        
        // Set active tenant
        localStorage.setItem('active_tenant', domain)
        
        // Also store in legacy format for compatibility
        localStorage.setItem('token', sessionData.token)
        localStorage.setItem('user', JSON.stringify({
          id: sessionData.id,
          email: sessionData.email,
          name: sessionData.name,
          tenantDomain: domain,
        }))

        console.log('✅ [LMS] Session created for tenant:', domain)
        
        // Refresh auth context
        if (refreshSession) {
          refreshSession()
        }
        
        // Force update user state directly to avoid race condition
        const userData = {
          id: sessionData.id,
          email: sessionData.email,
          name: sessionData.name,
          tenantDomain: domain,
        }
        
        // Update state directly via window event
        window.dispatchEvent(new CustomEvent('sso-session-created', { detail: userData }))
        
        setStatus('SSO successful! Redirecting to dashboard...')

        // Redirect immediately using window.location to avoid React router issues
        setTimeout(() => {
          console.log('✅ [LMS] Redirecting to dashboard')
          window.location.href = '/dashboard'
        }, 1000)
      } catch (error) {
        console.error('❌ [LMS] SSO sync error:', error)
        setStatus('SSO failed. Redirecting to login...')
        setTimeout(() => {
          window.location.href = '/login'
        }, 2000)
      }
    }

    handleSSO()
  }, []) // Only run once on mount

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">{status}</p>
      </div>
    </div>
  )
}

