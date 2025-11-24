'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function CoursePage() {
  const router = useRouter()

  useEffect(() => {
    router.push('/')
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-gray-600">Redirecting...</div>
    </div>
  )
}

