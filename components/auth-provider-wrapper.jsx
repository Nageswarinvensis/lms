'use client'

import { AuthProvider } from '@/contexts/auth-context'

export function AuthProviderWrapper({ children }) {
  return <AuthProvider>{children}</AuthProvider>
}

