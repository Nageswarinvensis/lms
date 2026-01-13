'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { getOrdersAPI, downloadInvoiceAPI } from '@/lib/api'
import { useToast } from '@/components/ui/toast'
import { Button } from '@/components/ui/button'
import {
  ShoppingBag,
  DollarSign,
  CheckCircle2,
  Calendar,
  Download,
  ExternalLink,
  BookOpen,
  RefreshCw,
  TrendingUp,
  FileText,
  X,
} from 'lucide-react'
import Link from 'next/link'

export default function OrdersPage() {
  const router = useRouter()
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const { toast, showToast, hideToast } = useToast()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState({
    totalPurchases: 0,
    totalSpent: 0,
    completedPurchases: 0,
  })
  const [downloadingInvoice, setDownloadingInvoice] = useState(null)

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated) {
        router.push('/login')
      } else {
        fetchOrders()
      }
    }
  }, [authLoading, isAuthenticated, router])

  const fetchOrders = async () => {
    setLoading(true)
    setError('')

    try {
      const result = await getOrdersAPI()
      
      if (result.success && result.data) {
        const ordersData = result.data.orders || []
        setOrders(ordersData)

        // Calculate summary from orders
        const completedOrders = ordersData.filter(
          order => order.payment_status?.toLowerCase() === 'completed' || 
                   order.status?.toLowerCase() === 'completed' ||
                   order.status?.toLowerCase() === 'success'
        )

        const totalSpent = completedOrders.reduce((sum, order) => {
          return sum + (parseFloat(order.amount || order.total || order.amount_paid || 0))
        }, 0)

        setSummary({
          totalPurchases: ordersData.length,
          totalSpent: totalSpent,
          completedPurchases: completedOrders.length,
        })
      } else {
        setOrders([])
        if (result.error) {
          setError(result.error)
        }
      }
    } catch (err) {
      console.error('Error fetching orders:', err)
      setOrders([])
      setError('Failed to load purchases. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadInvoice = async (orderId) => {
    setDownloadingInvoice(orderId)
    try {
      const result = await downloadInvoiceAPI(orderId)
      if (result.success) {
        showToast('Invoice downloaded successfully', 'success', 3000)
      } else {
        showToast(result.error || 'Failed to download invoice', 'error', 4000)
      }
    } catch (err) {
      console.error('Error downloading invoice:', err)
      showToast('Failed to download invoice. Please try again.', 'error', 4000)
    } finally {
      setDownloadingInvoice(null)
    }
  }

  const formatCurrency = (amount) => {
    if (typeof amount === 'string') {
      amount = parseFloat(amount)
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount || 0)
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    } catch (error) {
      return dateString
    }
  }

  const getStatusBadge = (status) => {
    const statusLower = (status || '').toLowerCase()
    
    switch (statusLower) {
      case 'completed':
      case 'success':
      case 'confirmed':
        return {
          className: 'bg-green-100 text-green-800',
          label: 'Completed',
          icon: CheckCircle2,
        }
      case 'pending':
      case 'processing':
        return {
          className: 'bg-yellow-100 text-yellow-800',
          label: 'Pending',
          icon: RefreshCw,
        }
      case 'failed':
      case 'cancelled':
      case 'canceled':
        return {
          className: 'bg-red-100 text-red-800',
          label: 'Failed',
          icon: X,
        }
      default:
        return {
          className: 'bg-gray-100 text-gray-800',
          label: status || 'Unknown',
          icon: FileText,
        }
    }
  }

  // Show loading state
  if (authLoading || loading) {
    return (
      <div className="px-4 sm:px-5 lg:px-6 py-5">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading purchases...</p>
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Purchases</h1>
        <p className="text-gray-600">View and manage your course purchases</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p className="text-sm">{error}</p>
          <button
            onClick={fetchOrders}
            className="mt-2 text-sm underline hover:no-underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Purchase Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Total Purchases */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <ShoppingBag className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Total Purchases</h3>
          <p className="text-3xl font-bold text-gray-900">{summary.totalPurchases}</p>
        </div>

        {/* Total Spent */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Total Spent</h3>
          <p className="text-3xl font-bold text-gray-900">{formatCurrency(summary.totalSpent)}</p>
        </div>

        {/* Completed Purchases */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <CheckCircle2 className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Completed Purchases</h3>
          <p className="text-3xl font-bold text-gray-900">{summary.completedPurchases}</p>
        </div>
      </div>

      {/* Purchases List */}
      {orders.length === 0 ? (
        // Empty State
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <div className="max-w-md mx-auto">
            <div className="bg-gray-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
              <ShoppingBag className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No purchases yet</h3>
            <p className="text-gray-600 mb-6">
              Start learning by purchasing a course!
            </p>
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
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2"
            >
              <BookOpen className="h-4 w-4" />
              Browse Courses
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusInfo = getStatusBadge(order.payment_status || order.status)
            const StatusIcon = statusInfo.icon
            const courseId = order.course_id || order.course?.id
            const isCompleted = (order.payment_status || order.status || '').toLowerCase() === 'completed' ||
                               (order.payment_status || order.status || '').toLowerCase() === 'success' ||
                               (order.payment_status || order.status || '').toLowerCase() === 'confirmed'

            return (
              <div
                key={order.id || order.order_id}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Left Section - Order Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {order.course_name || order.course?.name || order.course?.title || 'Course Name'}
                        </h3>
                        {order.course_category && (
                          <p className="text-sm text-gray-600 mb-2">
                            {order.course_category}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>{formatDate(order.purchase_date || order.created_at || order.date)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            <span className="font-mono">{order.order_id || order.id}</span>
                          </div>
                          {order.payment_method && (
                            <div className="text-gray-500">
                              {order.payment_method}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${statusInfo.className}`}>
                          <StatusIcon className="h-3 w-3" />
                          {statusInfo.label}
                        </span>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">
                            {formatCurrency(order.amount || order.total || order.amount_paid)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Section - Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 lg:flex-col lg:min-w-[200px]">
                    {isCompleted && courseId && (
                      <Link href={`/dashboard/my-courses/${courseId}`}>
                        <Button
                          variant="outline"
                          className="w-full sm:w-auto lg:w-full flex items-center justify-center gap-2"
                        >
                          <ExternalLink className="h-4 w-4" />
                          View Course
                        </Button>
                      </Link>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => handleDownloadInvoice(order.id || order.order_id)}
                      disabled={downloadingInvoice === (order.id || order.order_id)}
                      className="w-full sm:w-auto lg:w-full flex items-center justify-center gap-2"
                    >
                      {downloadingInvoice === (order.id || order.order_id) ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4" />
                          Download Invoice
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
