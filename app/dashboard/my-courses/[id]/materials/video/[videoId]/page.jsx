'use client'

import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Video } from 'lucide-react'

export default function VideoPlayerPage() {
  const params = useParams()
  const courseId = params.id
  const videoId = params.videoId

  // Sample video data - in real app, fetch from API
  // Using Invensis Learning YouTube videos
  const videoMaterials = {
    '2': {
      title: 'PMP Certification Training',
      description: 'Invensis Learning PMP certification training video',
      videoId: 'jJv0YVqJq0E' // Invensis Learning - PMP Certification Training
    },
    '4': {
      title: 'PMP Exam Preparation',
      description: 'Complete guide to PMP exam preparation and study tips',
      videoId: 'jJv0YVqJq0E' // Invensis Learning - PMP Certification Training
    }
  }

  const video = videoMaterials[videoId] || videoMaterials['2']

  return (
    <div className="container mx-auto px-6 py-5">
      {/* Back Link */}
      <Link
        href={`/dashboard/my-courses/${courseId}`}
        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 text-sm sm:text-base"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Course Materials
      </Link>

      {/* Video Header */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 sm:p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="bg-blue-500 p-3 rounded-lg">
            <Video className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{video.title}</h1>
            <p className="text-sm text-gray-600">{video.description}</p>
          </div>
        </div>
      </div>

      {/* Video Player */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 sm:p-6">
        <div className="relative w-full" style={{ paddingBottom: '56.25%', height: 0 }}>
          <iframe
            className="absolute top-0 left-0 w-full h-full rounded-lg"
            src={`https://www.youtube.com/embed/${video.videoId}`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  )
}

