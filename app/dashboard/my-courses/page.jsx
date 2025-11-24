'use client'

import Link from 'next/link'
import { BookOpen, Clock, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function MyCoursesPage() {
  const courses = [
    {
      id: 1,
      title: 'AWS Solutions Architect Associate',
      description: 'Master AWS cloud services, architecture best practices, and prepare for the AWS Solutions Architect certification exam.',
      duration: '32h',
      daysLeft: 350,
      progress: 20,
      status: 'active',
      image: '/api/placeholder/400/250'
    },
    {
      id: 2,
      title: 'Project Management Professional (PMP)',
      description: 'Comprehensive PMP certification training covering PMBOK Guide principles, project lifecycle, and best practices for professional project managers.',
      duration: '40h',
      daysLeft: 335,
      progress: 45,
      status: 'active',
      image: '/api/placeholder/400/250'
    },
    {
      id: 3,
      title: 'Agile & Scrum Master Certification',
      description: 'Learn agile methodologies and Scrum framework to become a certified Scrum Master and lead agile teams effectively.',
      duration: '35h',
      daysLeft: 320,
      progress: 75,
      status: 'active',
      image: '/api/placeholder/400/250'
    }
  ]

  return (
    <div className="container mx-auto px-6 py-5">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">My Courses</h1>
        <p className="text-sm sm:text-base text-gray-600">Access your learning materials and track progress</p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <div className="flex gap-4">
          <button className="px-4 py-2 border-b-2 border-blue-600 text-blue-600 font-medium">
            All
          </button>
          <button className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium">
            Active
          </button>
          <button className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium">
            Completed
          </button>
          <button className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium">
            Expired
          </button>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {courses.map((course) => (
          <div key={course.id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow">
            {/* Course Image */}
            <div className="relative h-40 sm:h-48 bg-gradient-to-br from-blue-400 to-blue-600">
              <div className="absolute top-3 right-3">
                <span className="bg-green-500 text-white text-xs font-semibold px-2 py-1 rounded">
                  {course.status}
                </span>
              </div>
            </div>

            {/* Course Content */}
            <div className="p-4 sm:p-6">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">{course.title}</h3>
              <p className="text-gray-600 text-xs sm:text-sm mb-4 line-clamp-2">{course.description}</p>

              {/* Course Details */}
              <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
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
                  <span className="text-sm font-medium text-gray-700">Progress</span>
                  <span className="text-sm font-semibold text-blue-600">{course.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all"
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
    </div>
  )
}

