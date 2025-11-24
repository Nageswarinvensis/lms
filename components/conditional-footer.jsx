'use client'

import { usePathname } from 'next/navigation'

export function ConditionalFooter() {
  const pathname = usePathname()

  // Don't show footer on dashboard routes or auth pages
  if (pathname?.startsWith('/dashboard') || pathname?.startsWith('/login') || pathname?.startsWith('/password-reset')) {
    return null
  }

  // Show footer for public pages
  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-auto">
      <div className="container mx-auto px-4 py-4">
        <p className="text-center text-gray-600 text-sm">
          © 2025 Invensis Learning. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

