'use client'

import { useState } from 'react'
import { Calendar, Clock, MapPin, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export default function MyTrainingPage() {
  const [activeTab, setActiveTab] = useState('all')
  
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
    },
    {
      id: 5,
      title: 'ITIL Foundation Certification',
      date: '10/11/2025',
      time: '14:00:00',
      duration: '90 minutes',
      location: 'Online',
      instructor: 'David Wilson',
      participants: 28,
      status: 'completed'
    },
    {
      id: 6,
      title: 'PRINCE2 Foundation',
      date: '05/11/2025',
      time: '09:00:00',
      duration: '120 minutes',
      location: 'Online',
      instructor: 'Lisa Anderson',
      participants: 22,
      status: 'completed'
    },
    {
      id: 7,
      title: 'Six Sigma Green Belt',
      date: '20/10/2025',
      time: '11:00:00',
      duration: '150 minutes',
      location: 'Online',
      instructor: 'Robert Taylor',
      participants: 18,
      status: 'cancelled'
    }
  ]

  // Filter trainings based on active tab
  const filteredTrainings = trainings.filter(training => {
    if (activeTab === 'all') return true
    return training.status === activeTab
  })

  return (
    <div className="px-4 sm:px-5 lg:px-6 py-4 sm:py-5">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">My Training</h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">View your scheduled training sessions and manage your learning schedule</p>
      </div>

      {/* Filter Tabs - Responsive */}
      <div className="mb-6 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        <div className="flex gap-2 sm:gap-4 min-w-max">
          {[
            { id: 'all', label: 'All' },
            { id: 'upcoming', label: 'Upcoming' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' }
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

      {/* Training Sessions */}
      <div className="space-y-4">
        {filteredTrainings.map((training) => {
          const statusColors = {
            upcoming: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400',
            completed: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400',
            cancelled: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'
          }
          
          return (
            <div key={training.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 p-4 sm:p-6 hover:shadow-lg transition-shadow">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                {/* Left Section - Training Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-3 gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-2 break-words">{training.title}</h3>
                      <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                          <span className="break-words">{training.date} at {training.time}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                          {training.duration}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                          {training.location}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                          {training.participants} participants
                        </span>
                      </div>
                    </div>
                    <span className={cn(
                      "text-xs font-semibold px-2.5 sm:px-3 py-1 rounded-full flex-shrink-0 capitalize",
                      statusColors[training.status] || statusColors.upcoming
                    )}>
                      {training.status}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                    Instructor: <span className="font-medium text-gray-900 dark:text-gray-200">{training.instructor}</span>
                  </p>
                </div>

                {/* Right Section - Actions */}
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 lg:flex-shrink-0">
                  <Button 
                    variant="outline" 
                    className="whitespace-nowrap w-full sm:w-auto border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    View Details
                  </Button>
                  {training.status === 'upcoming' && (
                    <Button className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white whitespace-nowrap w-full sm:w-auto">
                      Join Session
                    </Button>
                  )}
                  {training.status === 'completed' && (
                    <Button 
                      disabled
                      className="bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 whitespace-nowrap w-full sm:w-auto cursor-not-allowed"
                    >
                      Completed
                    </Button>
                  )}
                  {training.status === 'cancelled' && (
                    <Button 
                      disabled
                      className="bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 whitespace-nowrap w-full sm:w-auto cursor-not-allowed"
                    >
                      Cancelled
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty State (if no trainings) */}
      {filteredTrainings.length === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <Calendar className="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400 text-lg">No training sessions found</p>
          <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
            {activeTab === 'all' 
              ? 'Check back later for upcoming training opportunities'
              : `No ${activeTab} training sessions available`
            }
          </p>
        </div>
      )}
    </div>
  )
}

