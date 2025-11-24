'use client'

import { Calendar, Clock, MapPin, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function MyTrainingPage() {
  const trainings = [
    {
      id: 1,
      title: 'Project Management Professional (PMP)',
      date: '26/11/2025',
      time: '12:50:51',
      duration: '120 minutes',
      location: 'Online',
      instructor: 'John Smith',
      participants: 25,
      status: 'upcoming'
    },
    {
      id: 2,
      title: 'Agile & Scrum Master Certification',
      date: '29/11/2025',
      time: '12:50:51',
      duration: '90 minutes',
      location: 'Online',
      instructor: 'Sarah Johnson',
      participants: 30,
      status: 'upcoming'
    },
    {
      id: 3,
      title: 'AWS Solutions Architect Associate',
      date: '01/12/2025',
      time: '12:50:51',
      duration: '180 minutes',
      location: 'Online',
      instructor: 'Michael Brown',
      participants: 20,
      status: 'upcoming'
    },
    {
      id: 4,
      title: 'DevOps Fundamentals',
      date: '15/12/2025',
      time: '10:00:00',
      duration: '120 minutes',
      location: 'Online',
      instructor: 'Emily Davis',
      participants: 35,
      status: 'upcoming'
    }
  ]

  return (
    <div className="container mx-auto px-6 py-5">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">My Training</h1>
        <p className="text-sm sm:text-base text-gray-600">View your scheduled training sessions and manage your learning schedule</p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <div className="flex gap-4">
          <button className="px-4 py-2 border-b-2 border-blue-600 text-blue-600 font-medium">
            All
          </button>
          <button className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium">
            Upcoming
          </button>
          <button className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium">
            Completed
          </button>
          <button className="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium">
            Cancelled
          </button>
        </div>
      </div>

      {/* Training Sessions */}
      <div className="space-y-4">
        {trainings.map((training) => (
          <div key={training.id} className="bg-white rounded-lg shadow-md border border-gray-200 p-4 sm:p-6 hover:shadow-lg transition-shadow">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              {/* Left Section - Training Info */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{training.title}</h3>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {training.date} at {training.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {training.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {training.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {training.participants} participants
                      </span>
                    </div>
                  </div>
                  <span className="bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full">
                    {training.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  Instructor: <span className="font-medium">{training.instructor}</span>
                </p>
              </div>

              {/* Right Section - Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="outline" className="whitespace-nowrap w-full sm:w-auto">
                  View Details
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white whitespace-nowrap w-full sm:w-auto">
                  Join Session
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State (if no trainings) */}
      {trainings.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">No training sessions scheduled</p>
          <p className="text-gray-500 text-sm mt-2">Check back later for upcoming training opportunities</p>
        </div>
      )}
    </div>
  )
}

