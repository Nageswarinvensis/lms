'use client'

import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, FileText, Video } from 'lucide-react'

export default function CourseDetailPage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params.id

  // Sample course data - in real app, fetch from API
  const course = {
    id: courseId,
    title: 'AWS Solutions Architect Associate',
    description: 'Master AWS cloud services, architecture best practices, and prepare for the AWS Solutions Architect certification exam.',
    duration: '32h',
    daysLeft: 350,
    progress: 20,
    status: 'active'
  }

  // Sample course materials
  const materials = [
    {
      id: 1,
      type: 'pdf',
      title: 'PMP Exam Content Outline',
      description: 'Pdf Content',
      icon: FileText,
      iconColor: 'bg-red-500',
      href: `/dashboard/my-courses/${courseId}/materials/pdf/1`
    },
    {
      id: 2,
      type: 'video',
      title: 'PMP Certification Training',
      description: 'Video Content',
      icon: Video,
      iconColor: 'bg-blue-500',
      href: `/dashboard/my-courses/${courseId}/materials/video/2`
    },
    {
      id: 3,
      type: 'pdf',
      title: 'PMP Study Guide',
      description: 'Pdf Content',
      icon: FileText,
      iconColor: 'bg-red-500',
      href: `/dashboard/my-courses/${courseId}/materials/pdf/3`
    },
    {
      id: 4,
      type: 'video',
      title: 'PMP Exam Preparation',
      description: 'Video Content',
      icon: Video,
      iconColor: 'bg-blue-500',
      href: `/dashboard/my-courses/${courseId}/materials/video/4`
    }
  ]

  return (
    <div className="container mx-auto px-6 py-5">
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
      </div>
    </div>
  )
}

