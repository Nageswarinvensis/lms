'use client'

import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { Header } from './header'

export function ConditionalHeader() {
  const pathname = usePathname()
  const { isAuthenticated, loading } = useAuth()

  // Don't show header on dashboard routes or auth pages
  if (pathname?.startsWith('/dashboard') || pathname?.startsWith('/login') || pathname?.startsWith('/password-reset') || pathname?.startsWith('/set-password')) {
    return null
  }

  // Show header for public pages
  return <Header />
}

