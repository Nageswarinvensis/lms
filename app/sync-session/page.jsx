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
        // SECURE: Get token from URL (no sensitive data in URL)
        const token = searchParams.get('token')
        
        // Check for old insecure format (reject it)
        const oldSso = searchParams.get('sso')
        if (oldSso && !token) {
          console.warn('⚠️ [LMS] Old insecure SSO format detected, redirecting to login.')
          setStatus('Insecure SSO format detected. Redirecting to login...')
          setTimeout(() => {
            window.location.href = '/login'
          }, 2000)
          return
        }

        if (!token) {
          console.error('❌ [LMS] Missing SSO token')
          setStatus('Missing SSO token. Redirecting to login...')
          setTimeout(() => {
            window.location.href = '/login'
          }, 2000)
          return
        }

        console.log('🔐 [LMS] Validating SSO token...', { token: token.substring(0, 8) + '...' })

        // SECURE: Validate token and get session data from tenant app (server-side)
        // Get tenant domain from URL (public info, not sensitive) to determine which tenant app to call
        const tenantDomain = searchParams.get('domain')
        
        if (!tenantDomain) {
          console.error('❌ [LMS] Missing tenant domain in URL')
          setStatus('Missing tenant domain. Redirecting to login...')
          setTimeout(() => {
            window.location.href = '/login'
          }, 2000)
          return
        }
        
        // Determine tenant app URL based on domain
        // For development: learning.com:3001, pmp.com:3001, etc.
        // For production: https://learning.com, https://pmp.com, etc.
        let tenantUrl
        if (process.env.NEXT_PUBLIC_TENANT_URL) {
          // Production: use environment variable
          tenantUrl = process.env.NEXT_PUBLIC_TENANT_URL
        } else {
          // Development: construct URL from domain and port
          const protocol = window.location.protocol
          const port = '3001' // Tenant app port in development
          tenantUrl = `${protocol}//${tenantDomain}:${port}`
        }
        
        console.log('🔐 [LMS] Validating token with tenant:', { 
          tenantDomain, 
          tenantUrl,
          fullUrl: `${tenantUrl}/api/auth/validate-sso-token?token=${token.substring(0, 8)}...`
        })
        
        console.log('🔐 [LMS] Calling tenant API:', `${tenantUrl}/api/auth/validate-sso-token?token=${token.substring(0, 8)}...`)
        
        // First, test CORS connectivity with health check
        try {
          const healthCheck = await fetch(`${tenantUrl}/api/auth/sso-health`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          });
          if (healthCheck.ok) {
            console.log('✅ [LMS] CORS connectivity confirmed');
          }
        } catch (healthError) {
          console.warn('⚠️ [LMS] Health check failed (non-critical):', healthError.message);
        }
        
        // Now validate the token
        const response = await fetch(`${tenantUrl}/api/auth/validate-sso-token?token=${token}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          // Add timeout to prevent hanging
          signal: AbortSignal.timeout(10000), // 10 second timeout
        })

        // Check if response is JSON (API route) or HTML (404/error page)
        const contentType = response.headers.get('content-type')
        if (!contentType || !contentType.includes('application/json')) {
          const text = await response.text()
          console.error('❌ [LMS] API route not found or returned HTML:', {
            status: response.status,
            contentType,
            url: `${tenantUrl}/api/auth/validate-sso-token`,
            preview: text.substring(0, 200)
          })
          setStatus('API route not found. Check tenant app is running. Redirecting to login...')
          setTimeout(() => {
            window.location.href = '/login'
          }, 2000)
          return
        }

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          console.error('❌ [LMS] Token validation failed:', {
            status: response.status,
            statusText: response.statusText,
            error: errorData.error,
            tenantUrl,
            token: token.substring(0, 8) + '...'
          })
          setStatus(`Token validation failed: ${errorData.error || response.statusText}. Redirecting to login...`)
          setTimeout(() => {
            window.location.href = '/login'
          }, 2000)
          return
        }

        const responseData = await response.json()
        console.log('✅ [LMS] Token validation response:', responseData)
        
        if (!responseData.sessionData) {
          console.error('❌ [LMS] No sessionData in response:', responseData)
          setStatus('Invalid response from tenant app. Redirecting to login...')
          setTimeout(() => {
            window.location.href = '/login'
          }, 2000)
          return
        }
        
        const { sessionData: serverSessionData } = responseData

        if (!serverSessionData || !serverSessionData.domain) {
          console.error('❌ [LMS] Invalid session data from token')
          setStatus('Invalid session data. Redirecting to login...')
          setTimeout(() => {
            window.location.href = '/login'
          }, 2000)
          return
        }

        console.log('✅ [LMS] SSO token validated:', { 
          domain: serverSessionData.domain,
          email: serverSessionData.email 
        })

        // Create session data with tenant context (from secure server response)
        const sessionData = {
          id: serverSessionData.id,
          email: serverSessionData.email,
          name: serverSessionData.name,
          token: serverSessionData.token || `sso_token_${serverSessionData.id}_${Date.now()}`,
          tenantDomain: serverSessionData.domain, // Store tenant domain
          loginTime: new Date().toISOString(),
        }

        // Store tenant-specific session
        const sessionKey = `lms_session_${serverSessionData.domain}`
        localStorage.setItem(sessionKey, JSON.stringify(sessionData))
        
        // Set active tenant
        localStorage.setItem('active_tenant', serverSessionData.domain)
        
        // Also store in legacy format for compatibility
        localStorage.setItem('token', sessionData.token)
        localStorage.setItem('user', JSON.stringify({
          id: sessionData.id,
          email: sessionData.email,
          name: sessionData.name,
          tenantDomain: serverSessionData.domain,
        }))

        console.log('✅ [LMS] Session created for tenant:', serverSessionData.domain)
        
        // Refresh auth context
        if (refreshSession) {
          refreshSession()
        }
        
        // Force update user state directly to avoid race condition
        const userData = {
          id: sessionData.id,
          email: sessionData.email,
          name: sessionData.name,
          tenantDomain: serverSessionData.domain,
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
        // Handle specific error types
        let errorMessage = 'Unknown error';
        if (error.name === 'AbortError' || error.message.includes('timeout')) {
          errorMessage = 'Request timeout - tenant app may be unreachable';
        } else if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
          errorMessage = 'Network error - check CORS configuration and tenant app is running';
        } else {
          errorMessage = error.message;
        }
        
        console.error('❌ [LMS] SSO sync error:', {
          error: errorMessage,
          errorName: error.name,
          stack: error.stack,
          token: searchParams.get('token')?.substring(0, 8) + '...',
          domain: searchParams.get('domain'),
          tenantUrl: searchParams.get('domain') ? `${window.location.protocol}//${searchParams.get('domain')}:3001` : 'unknown'
        })
        setStatus(`SSO failed: ${errorMessage}. Redirecting to login...`)
        setTimeout(() => {
          window.location.href = '/login'
        }, 3000)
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

