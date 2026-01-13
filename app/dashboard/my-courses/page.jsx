'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { BookOpen, Clock, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/auth-context'

// Fallback demo data - shown immediately while API loads
const fallbackCourses = [
  {
    id: 1,
    title: 'AWS Solutions Architect Associate',
    description: 'Master AWS cloud services, architecture best practices, and prepare for the AWS Solutions Architect certification exam.',
    duration: '32h',
    daysLeft: 350,
    progress: 20,
    status: 'active',
    image: 'https://alpha.invensislearning.com/storage/new_service_banners/pmp.webp'
  },
  {
    id: 2,
    title: 'Project Management Professional (PMP)',
    description: 'Comprehensive PMP certification training covering PMBOK Guide principles, project lifecycle, and best practices for professional project managers.',
    duration: '40h',
    daysLeft: 335,
    progress: 45,
    status: 'active',
    image: 'https://alpha.invensislearning.com/storage/new_service_banners/pmp.webp'
  },
  {
    id: 3,
    title: 'Agile & Scrum Master Certification',
    description: 'Learn agile methodologies and Scrum framework to become a certified Scrum Master and lead agile teams effectively.',
    duration: '35h',
    daysLeft: 320,
    progress: 75,
    status: 'active',
    image: 'https://alpha.invensislearning.com/storage/new_service_banners/pmp.webp'
  }
]

export default function MyCoursesPage() {
  const [activeTab, setActiveTab] = useState('all')
  // Initialize with fallback data immediately - no waiting for API
  const [courses, setCourses] = useState(fallbackCourses)
  const [loading, setLoading] = useState(false) // Start with false - data already loaded
  const [error, setError] = useState(null)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    // Try to fetch from API in background, but don't block UI
    const fetchCoursesFromAPI = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token || !isAuthenticated) {
          // Keep fallback data if not authenticated
          return
        }

        const { getCoursesAPI } = await import('@/lib/api')
        const result = await getCoursesAPI(token)

        if (result.success && result.courses && result.courses.length > 0) {
          // Only update if API returns real data
          console.log('API returned courses, updating with real data')
          setCourses(result.courses)
        } else {
          // API failed or returned empty, keep fallback data
          console.log('API not ready or returned empty, using fallback demo data')
        }
      } catch (err) {
        // Network error or API not ready - keep fallback data (already set)
        console.log('API not available, using fallback demo data:', err.message)
      }
    }

    // Fetch in background without blocking
    if (isAuthenticated) {
      fetchCoursesFromAPI()
    }
    // Don't wait for API - fallback data is already shown
  }, [isAuthenticated])

  // Filter courses based on active tab
  const filteredCourses = courses.filter(course => {
    if (activeTab === 'all') return true
    return course.status === activeTab
  })

  return (
    <div className="px-4 sm:px-5 lg:px-6 py-4 sm:py-5">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">My Courses</h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Access your learning materials and track progress</p>
      </div>

      {/* Filter Tabs - Responsive */}
      <div className="mb-6 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        <div className="flex gap-2 sm:gap-4 min-w-max">
          {[
            { id: 'all', label: 'All' },
            { id: 'active', label: 'Active' },
            { id: 'completed', label: 'Completed' },
            { id: 'expired', label: 'Expired' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-3 sm:px-4 py-2 text-sm sm:text-base font-medium whitespace-nowrap transition-colors",
                "border-b-2",
                activeTab === tab.id
                  ? "border-blue-600 dark:border-blue-400 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-600">Loading courses...</div>
        </div>
      )}

      {/* Courses Grid */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredCourses.map((course) => (
          <div key={course.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
            {/* Course Image */}
            <div className="relative h-40 sm:h-48 w-full overflow-hidden">
              <img 
                src={course.image} 
                alt={course.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 right-3">
                <span className="bg-green-500 text-white text-xs font-semibold px-2 py-1 rounded">
                  {course.status}
                </span>
              </div>
            </div>

            {/* Course Content */}
            <div className="p-4 sm:p-6">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">{course.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-4 line-clamp-2">{course.description}</p>

              {/* Course Details */}
              <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                <span className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {course.duration}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {course.daysLeft} days left
                </span>
              </div>

              {/* Progress Bar */}
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
                  <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">{course.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all"
                    style={{ width: `${course.progress}%` }}
                  ></div>
                </div>
              </div>

              {/* Action Button */}
              <Link href={`/dashboard/my-courses/${course.id}`} className="block w-full">
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  View Course Materials
                  <span className="ml-2">→</span>
                </Button>
              </Link>
            </div>
          </div>
        ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && filteredCourses.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm py-16 px-6">
          <div className="max-w-md mx-auto text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-gray-100 dark:bg-gray-700 rounded-full p-4">
                <BookOpen className="h-12 w-12 text-gray-400 dark:text-gray-500" />
              </div>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              No courses found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {activeTab === 'all' && 'You haven\'t enrolled in any courses yet.'}
              {activeTab === 'active' && 'No active courses available.'}
              {activeTab === 'completed' && 'No completed courses available.'}
              {activeTab === 'expired' && 'No expired courses available.'}
            </p>
            {activeTab === 'all' && (
              <button
                onClick={() => {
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
                }}
                className="inline-block mt-6 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
              >
                Browse Courses
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

