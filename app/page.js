'use client'

import { useAuth } from '@/contexts/auth-context'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  const { isAuthenticated, user } = useAuth()

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          {isAuthenticated ? `Welcome, ${user?.name || 'User'}!` : 'Welcome'}
        </h2>
        <p className="text-xl text-gray-600 mb-8">
          {isAuthenticated 
            ? 'Access your dashboard to view courses, training, and more.'
            : 'This is a basic authentication flow application.'}
        </p>
        {isAuthenticated && (
          <Link href="/dashboard">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              Go to My Dashboard
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}

