'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { User, ChevronDown, LogOut, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/auth-context'

export function UserMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)
  const { isAuthenticated, logout, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const handleLogout = () => {
    setIsOpen(false)
    logout()
  }

  const handleWebsiteHome = () => {
    setIsOpen(false)
    // Get tenant domain from user (e.g., learning.com, pmp.com)
    const tenantDomain = user?.tenantDomain || localStorage.getItem('active_tenant')
    
    if (tenantDomain) {
      // Determine protocol and port for development
      const protocol = window.location.protocol
      const currentPort = window.location.port
      // If LMS is on 3001, tenant is on 3000 (and vice versa)
      const tenantPort = currentPort === '3001' ? '3000' : (currentPort === '3000' ? '3001' : '3000')
      
      // Build website URL
      const websiteUrl = process.env.NEXT_PUBLIC_TENANT_URL 
        ? `${process.env.NEXT_PUBLIC_TENANT_URL}`
        : `${protocol}//${tenantDomain}:${tenantPort}`
      
      console.log('🌐 [LMS] Redirecting to website:', websiteUrl)
      window.location.href = websiteUrl
    } else {
      // Fallback: try to detect from current hostname
      const hostname = window.location.hostname
      const protocol = window.location.protocol
      const currentPort = window.location.port
      const tenantPort = currentPort === '3001' ? '3000' : (currentPort === '3000' ? '3001' : '3000')
      
      // Try common domains
      const fallbackUrl = `${protocol}//${hostname}:${tenantPort}`
      console.log('🌐 [LMS] Using fallback URL:', fallbackUrl)
      window.location.href = fallbackUrl
    }
  }

  if (!isAuthenticated) {
    return (
      <Link href="/login">
        <Button variant="default">
          Login
        </Button>
      </Link>
    )
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
      >
        <User className="h-5 w-5 text-gray-700" />
        <ChevronDown className={cn("h-4 w-4 text-gray-700 transition-transform", isOpen && "rotate-180")} />
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-50">
          <Link
            href="/dashboard"
            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
            onClick={() => setIsOpen(false)}
          >
            My Dashboard
          </Link>
          <button
            onClick={handleWebsiteHome}
            className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Website Home
          </button>
          <button
            onClick={handleLogout}
            className="w-full text-left block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      )}
    </div>
  )
}

