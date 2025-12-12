'use client'

import Link from 'next/link'
import { BookOpen, Calendar, Clock, DollarSign, Gift, Wallet, Users } from 'lucide-react'

export default function DashboardPage() {

  return (
    <div className="px-4 sm:px-5 lg:px-6 py-4 sm:py-5">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Dashboard</h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">Welcome to your learning portal</p>
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <Link
          href="/dashboard/my-courses"
          className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 border-2 border-transparent hover:border-blue-500 dark:hover:border-blue-400 transition-colors"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="p-2 sm:p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex-shrink-0">
              <BookOpen className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100">My Courses</h3>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">View and manage your courses</p>
            </div>
          </div>
        </Link>
        <Link
          href="/dashboard/my-training"
          className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 border-2 border-transparent hover:border-blue-500 dark:hover:border-blue-400 transition-colors"
        >
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="p-2 sm:p-3 bg-green-100 dark:bg-green-900/30 rounded-lg flex-shrink-0">
              <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 dark:text-green-400" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100">My Training</h3>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">View your training schedule</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 border-l-4 border-blue-500 dark:border-blue-400">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-1">Active Courses</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">3</p>
            </div>
            <BookOpen className="h-8 w-8 sm:h-10 sm:w-10 text-blue-500" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 border-l-4 border-green-500 dark:border-green-400">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-1">Upcoming Classes</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">3</p>
            </div>
            <Calendar className="h-8 w-8 sm:h-10 sm:w-10 text-green-500 dark:text-green-400 flex-shrink-0" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 border-l-4 border-yellow-500 dark:border-yellow-400">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-1">Total Orders</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">2</p>
            </div>
            <DollarSign className="h-8 w-8 sm:h-10 sm:w-10 text-yellow-500 dark:text-yellow-400 flex-shrink-0" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 border-l-4 border-purple-500 dark:border-purple-400">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-1">Loyalty Points</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">32,870</p>
            </div>
            <Gift className="h-8 w-8 sm:h-10 sm:w-10 text-purple-500 dark:text-purple-400 flex-shrink-0" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 border-l-4 border-green-500 dark:border-green-400">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-1">Referral Earnings</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">$329.70</p>
            </div>
            <Wallet className="h-8 w-8 sm:h-10 sm:w-10 text-green-500 dark:text-green-400 flex-shrink-0" />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6 border-l-4 border-pink-500 dark:border-pink-400">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mb-1">Successful Referrals</p>
              <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">3</p>
            </div>
            <Users className="h-8 w-8 sm:h-10 sm:w-10 text-pink-500 dark:text-pink-400 flex-shrink-0" />
          </div>
        </div>
      </div>

      {/* Active Courses and Upcoming Classes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Active Courses */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Active Courses</h2>
          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-100 mb-2">AWS Solutions Architect Associate</h3>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Progress</span>
                <span className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400">20%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                <div className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all" style={{ width: '20%' }}></div>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-100 mb-2">Project Management Professional (PMP)</h3>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Progress</span>
                <span className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400">45%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                <div className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all" style={{ width: '45%' }}></div>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-100 mb-2">Agile & Scrum Master Certification</h3>
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">Progress</span>
                <span className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400">75%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                <div className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all" style={{ width: '75%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Classes */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Upcoming Classes</h2>
          <div className="space-y-4">
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-100 mb-2">Project Management Professional (PMP)</h3>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                  <span className="break-words">26/11/2025, 12:50:51</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                  120 minutes
                </span>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-100 mb-2">Agile & Scrum Master Certification</h3>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                  <span className="break-words">29/11/2025, 12:50:51</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                  90 minutes
                </span>
              </div>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
              <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-gray-100 mb-2">AWS Solutions Architect Associate</h3>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                  <span className="break-words">01/12/2025, 12:50:51</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4 flex-shrink-0" />
                  180 minutes
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

