'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, FileText, Video } from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'

// Fallback course data - shown immediately
const fallbackCourses = {
  '1': {
    id: '1',
    title: 'AWS Solutions Architect Associate',
    description: 'Master AWS cloud services, architecture best practices, and prepare for the AWS Solutions Architect certification exam.',
    duration: '32h',
    daysLeft: 350,
    progress: 20,
    status: 'active'
  },
  '2': {
    id: '2',
    title: 'Project Management Professional (PMP)',
    description: 'Comprehensive PMP certification training covering PMBOK Guide principles, project lifecycle, and best practices for professional project managers.',
    duration: '40h',
    daysLeft: 335,
    progress: 45,
    status: 'active'
  },
  '3': {
    id: '3',
    title: 'Agile & Scrum Master Certification',
    description: 'Learn agile methodologies and Scrum framework to become a certified Scrum Master and lead agile teams effectively.',
    duration: '35h',
    daysLeft: 320,
    progress: 75,
    status: 'active'
  }
}

// Fallback materials data - shown immediately
const fallbackMaterials = {
  '1': [
    {
      id: 1,
      type: 'pdf',
      title: 'AWS Architecture Best Practices',
      description: 'Pdf Content',
      icon: FileText,
      iconColor: 'bg-red-500',
    },
    {
      id: 2,
      type: 'video',
      title: 'AWS Solutions Architect Training',
      description: 'Video Content',
      icon: Video,
      iconColor: 'bg-blue-500',
    }
  ],
  '2': [
    {
      id: 1,
      type: 'pdf',
      title: 'PMP Exam Content Outline',
      description: 'Pdf Content',
      icon: FileText,
      iconColor: 'bg-red-500',
    },
    {
      id: 2,
      type: 'video',
      title: 'PMP Certification Training',
      description: 'Video Content',
      icon: Video,
      iconColor: 'bg-blue-500',
    },
    {
      id: 3,
      type: 'pdf',
      title: 'PMP Study Guide',
      description: 'Pdf Content',
      icon: FileText,
      iconColor: 'bg-red-500',
    },
    {
      id: 4,
      type: 'video',
      title: 'PMP Exam Preparation',
      description: 'Video Content',
      icon: Video,
      iconColor: 'bg-blue-500',
    }
  ],
  '3': [
    {
      id: 1,
      type: 'pdf',
      title: 'Scrum Guide',
      description: 'Pdf Content',
      icon: FileText,
      iconColor: 'bg-red-500',
    },
    {
      id: 2,
      type: 'video',
      title: 'Agile Scrum Master Training',
      description: 'Video Content',
      icon: Video,
      iconColor: 'bg-blue-500',
    }
  ]
}

export default function CourseDetailPage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params.id
  const { isAuthenticated } = useAuth()
  
  // Initialize with fallback data immediately - no waiting
  const [course, setCourse] = useState(fallbackCourses[courseId] || fallbackCourses['2'])
  const [materials, setMaterials] = useState(() => {
    const courseMaterials = fallbackMaterials[courseId] || fallbackMaterials['2'] || []
    // Add href to each material
    return courseMaterials.map((material) => ({
      ...material,
      href: `/dashboard/my-courses/${courseId}/materials/${material.type}/${material.id}`,
    }))
  })
  const [loading, setLoading] = useState(false) // Start with false - data already loaded
  const [error, setError] = useState(null)

  useEffect(() => {
    // Try to fetch from API in background, but don't block UI
    const fetchCourseDataFromAPI = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token || !isAuthenticated) {
          // Keep fallback data if not authenticated
          return
        }

        // Fetch course details and materials in parallel
        const { getCourseByIdAPI, getCourseMaterialsAPI } = await import('@/lib/api')
        const [courseResult, materialsResult] = await Promise.all([
          getCourseByIdAPI(token, courseId),
          getCourseMaterialsAPI(token, courseId),
        ])

        if (courseResult.success && courseResult.course) {
          console.log('API returned course data, updating with real data')
          setCourse(courseResult.course)
        } else {
          console.log('Course API not ready, using fallback data')
        }

        if (materialsResult.success && materialsResult.materials && materialsResult.materials.length > 0) {
          // Map API materials to UI format
          const mappedMaterials = materialsResult.materials.map((material) => {
            const type = material.type?.toLowerCase() || 'pdf'
            return {
              id: material.id,
              type: type,
              title: material.title || material.name,
              description: material.description || (type === 'pdf' ? 'Pdf Content' : 'Video Content'),
              icon: type === 'pdf' ? FileText : Video,
              iconColor: type === 'pdf' ? 'bg-red-500' : 'bg-blue-500',
              href: `/dashboard/my-courses/${courseId}/materials/${type}/${material.id}`,
            }
          })
          console.log('API returned materials, updating with real data')
          setMaterials(mappedMaterials)
        } else {
          console.log('Materials API not ready, using fallback data')
        }
      } catch (err) {
        // Network error or API not ready - keep fallback data (already set)
        console.log('API not available, using fallback demo data:', err.message)
      }
    }

    // Fetch in background without blocking
    if (isAuthenticated) {
      fetchCourseDataFromAPI()
    }
    // Don't wait for API - fallback data is already shown
  }, [courseId, isAuthenticated])

  return (
    <div className="px-4 sm:px-5 lg:px-6 py-5">
      {/* Back Link */}
      <Link
        href="/dashboard/my-courses"
        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 text-sm sm:text-base"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Courses
      </Link>

      {/* Course Info Card */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 sm:p-8 mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">{course.title}</h1>
        <p className="text-sm sm:text-base text-gray-600">{course.description}</p>
      </div>

      {/* Course Materials Section */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 sm:p-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">Course Materials</h2>
        
        {materials.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600">No materials available</p>
          </div>
        ) : (
          <div className="space-y-3">
            {materials.map((material) => {
              const Icon = material.icon
              return (
                <Link
                  key={material.id}
                  href={material.href}
                  className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 hover:border-blue-300 transition-all cursor-pointer"
                >
                  <div className={`${material.iconColor} p-3 rounded-lg flex-shrink-0`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1">
                      {material.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600">{material.description}</p>
                  </div>
                  <ArrowLeft className="h-5 w-5 text-gray-400 rotate-180 flex-shrink-0" />
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

