'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { getProfileAPI } from '@/lib/api'
import { useToast } from '@/components/ui/toast'
import {
  Award,
  Gift,
  TrendingUp,
  TrendingDown,
  Star,
  RefreshCw,
  Inbox,
} from 'lucide-react'

export default function LoyaltyPointsPage() {
  const router = useRouter()
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const { toast, showToast, hideToast } = useToast()

  const [loyaltyPoints, setLoyaltyPoints] = useState(0)
  const [totalEarned, setTotalEarned] = useState(null) // null means no data
  const [totalRedeemed, setTotalRedeemed] = useState(null) // null means no data
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pointsHistory, setPointsHistory] = useState([]) // Empty by default

  // Fetch profile data to get latest loyalty points
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      fetchLoyaltyPoints()
    } else if (!authLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [authLoading, isAuthenticated, router])

  const fetchLoyaltyPoints = async () => {
    setLoading(true)
    setError('')

    try {
      let points = 0
      let earned = null
      let redeemed = null
      let history = []

      // First, try to get points from user object in localStorage
      if (user) {
        points = user.loyalty_points || user.loyaltyPoints || 0
        
        // Check if user object has total_earned and total_redeemed
        if (user.total_earned !== undefined) {
          earned = user.total_earned
        }
        if (user.total_redeemed !== undefined) {
          redeemed = user.total_redeemed
        }
        
        // Check if user object has transaction history
        if (user.points_history && Array.isArray(user.points_history)) {
          history = user.points_history
        }
      }

      // Then fetch latest profile data from API
      const token = localStorage.getItem('token')
      if (token) {
        const result = await getProfileAPI(token)
        if (result.success && result.customer) {
          const customer = result.customer
          
          // Get loyalty points
          points = customer.loyalty_points || customer.loyaltyPoints || points
          
          // Get total earned and total redeemed from API response
          if (customer.total_earned !== undefined) {
            earned = customer.total_earned
          } else if (customer.totalEarned !== undefined) {
            earned = customer.totalEarned
          }
          
          if (customer.total_redeemed !== undefined) {
            redeemed = customer.total_redeemed
          } else if (customer.totalRedeemed !== undefined) {
            redeemed = customer.totalRedeemed
          }
          
          // Get transaction history from API response
          if (customer.points_history && Array.isArray(customer.points_history)) {
            history = customer.points_history
          } else if (customer.pointsHistory && Array.isArray(customer.pointsHistory)) {
            history = customer.pointsHistory
          }
          
          // If we have history but no totals, calculate from history
          if (history.length > 0 && (earned === null || redeemed === null)) {
            const calculatedEarned = history
              .filter((t) => t.type === 'earned' || t.type === 'Earned')
              .reduce((sum, t) => sum + (t.points || t.amount || 0), 0)
            const calculatedRedeemed = history
              .filter((t) => t.type === 'redeemed' || t.type === 'Redeemed')
              .reduce((sum, t) => sum + (t.points || t.amount || 0), 0)
            
            if (earned === null && calculatedEarned > 0) {
              earned = calculatedEarned
            }
            if (redeemed === null && calculatedRedeemed > 0) {
              redeemed = calculatedRedeemed
            }
          }

          // Update user in localStorage with latest data
          if (user) {
            const updatedUser = {
              ...user,
              loyalty_points: points,
              total_earned: earned,
              total_redeemed: redeemed,
              points_history: history,
            }
            localStorage.setItem('user', JSON.stringify(updatedUser))
          }
        }
      }

      // Set state
      setLoyaltyPoints(points)
      setTotalEarned(earned)
      setTotalRedeemed(redeemed)
      setPointsHistory(history)
      
    } catch (err) {
      console.error('Error fetching loyalty points:', err)
      setError('Failed to load loyalty points')
      
      // Fallback: use points from user object only
      if (user && (user.loyalty_points !== undefined || user.loyaltyPoints !== undefined)) {
        setLoyaltyPoints(user.loyalty_points || user.loyaltyPoints || 0)
      }
    } finally {
      setLoading(false)
    }
  }

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return ''
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }) + ', ' + date.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    } catch (error) {
      return dateString
    }
  }

  if (authLoading || loading) {
    return (
      <div className="px-4 sm:px-5 lg:px-6 py-5">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading loyalty points...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 sm:px-5 lg:px-6 py-5">
      {toast && (
        <div className="fixed top-4 right-4 z-50">
          <div
            className={`${
              toast.type === 'success'
                ? 'bg-green-50 border-green-200 text-green-800'
                : 'bg-red-50 border-red-200 text-red-800'
            } border rounded-lg shadow-lg px-4 py-3 flex items-center gap-3 min-w-[300px] max-w-md`}
          >
            <p className="flex-1 text-sm font-medium">{toast.message}</p>
            <button
              onClick={hideToast}
              className="text-current opacity-70 hover:opacity-100"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
          Loyalty Points
        </h1>
        <p className="text-gray-600">
          Earn points with every purchase and redeem them for discounts.
        </p>
      </div>

      {/* Your Points Balance Card */}
      <div className="mb-8">
        <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl shadow-lg p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-white/20 backdrop-blur-sm p-3 rounded-lg">
              <Award className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-white text-lg font-semibold">Your Points Balance</h2>
          </div>
          
          <div className="mb-6">
            <p className="text-white text-5xl sm:text-6xl font-bold">
              {loyaltyPoints.toLocaleString()} pts
            </p>
          </div>

          {/* Total Earned and Total Redeemed */}
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
              <p className="text-white/80 text-sm mb-1">Total Earned</p>
              <p className="text-white text-2xl font-bold">
                {(totalEarned !== null ? totalEarned : 0).toLocaleString()}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
              <p className="text-white/80 text-sm mb-1">Total Redeemed</p>
              <p className="text-white text-2xl font-bold">
                {(totalRedeemed !== null ? totalRedeemed : 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* How Loyalty Points Work */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
          How Loyalty Points Work
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Earn Points */}
          <div className="text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Gift className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Earn Points</h3>
            <p className="text-sm text-gray-600">
              Get 10 points for every dollar spent on courses
            </p>
          </div>

          {/* Accumulate */}
          <div className="text-center">
            <div className="bg-green-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Star className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Accumulate</h3>
            <p className="text-sm text-gray-600">
              Points never expire and keep accumulating
            </p>
          </div>

          {/* Redeem */}
          <div className="text-center">
            <div className="bg-yellow-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
              <TrendingDown className="h-8 w-8 text-yellow-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Redeem</h3>
            <p className="text-sm text-gray-600">
              Use 100 points to get $1 off your next purchase
            </p>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
          Transaction History
        </h2>
        {pointsHistory.length === 0 ? (
          <div className="text-center py-16">
            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Inbox className="h-10 w-10 text-gray-400" />
            </div>
            <p className="text-gray-600 font-medium mb-2 text-lg">
              No transaction history yet
            </p>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Start earning points by purchasing courses or completing activities to see your transaction history here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {pointsHistory.map((transaction, index) => {
              const type = transaction.type?.toLowerCase() || ''
              const isEarned = type === 'earned'
              const description = transaction.description || transaction.reason || 'Transaction'
              const points = transaction.points || transaction.amount || 0
              const date = formatDate(transaction.date || transaction.created_at || transaction.timestamp)
              
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                        isEarned
                          ? 'bg-green-100'
                          : 'bg-red-100'
                      }`}
                    >
                      {isEarned ? (
                        <TrendingUp className="h-6 w-6 text-green-600" />
                      ) : (
                        <TrendingDown className="h-6 w-6 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {description}
                      </p>
                      {date && (
                        <p className="text-sm text-gray-500">
                          {date}
                        </p>
                      )}
                    </div>
                  </div>
                  <span
                    className={`font-semibold text-lg ${
                      isEarned
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}
                  >
                    {isEarned ? '+' : '-'}
                    {points.toLocaleString()} pts
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
