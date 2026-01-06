'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import {
  getReferralSummaryAPI,
  getReferralCodeAPI,
  getReferralLinkAPI,
  sendReferralInvitationAPI,
  getReferralHistoryAPI,
} from '@/lib/api'
import { useToast } from '@/components/ui/toast'
import {
  Copy,
  Check,
  Mail,
  Share2,
  DollarSign,
  Users,
  Award,
  Send,
  RefreshCw,
  Gift,
  UserPlus,
  ShoppingCart,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
} from 'lucide-react'

export default function ReferralsPage() {
  const router = useRouter()
  const { isAuthenticated, loading: authLoading } = useAuth()
  const { toast, showToast, hideToast } = useToast()

  // State for summary data
  const [summary, setSummary] = useState({
    total_earnings: '0.0',
    total_referrals: 0,
    completed_referrals: 0,
  })

  // State for referral code and link
  const [referralCode, setReferralCode] = useState('')
  const [referralLink, setReferralLink] = useState('')

  // State for invitation form
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteError, setInviteError] = useState('')
  const [sendingInvite, setSendingInvite] = useState(false)

  // State for referral history
  const [referralHistory, setReferralHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)

  // Copy states
  const [copiedCode, setCopiedCode] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  // Loading states
  const [loading, setLoading] = useState(true)

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [isAuthenticated, authLoading, router])

  // Fetch all referral data
  useEffect(() => {
    if (isAuthenticated && !authLoading) {
      fetchReferralData()
    }
  }, [isAuthenticated, authLoading])

  const fetchReferralData = async () => {
    setLoading(true)
    try {
      // Fetch summary
      const summaryResult = await getReferralSummaryAPI()
      if (summaryResult.success) {
        setSummary(summaryResult.data)
      }

      // Fetch referral link (includes code)
      const linkResult = await getReferralLinkAPI()
      if (linkResult.success) {
        setReferralLink(linkResult.data.referral_link)
        setReferralCode(linkResult.data.referral_code)
      } else {
        // Fallback: try to get just the code
        const codeResult = await getReferralCodeAPI()
        if (codeResult.success) {
          setReferralCode(codeResult.data.referral_code)
          // Generate link if code is available
          if (codeResult.data.referral_code) {
            setReferralLink(`${window.location.origin}/ref/${codeResult.data.referral_code}`)
          }
        }
      }

      // Fetch history
      await fetchHistory()
    } catch (error) {
      console.error('Error fetching referral data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchHistory = async () => {
    setLoadingHistory(true)
    try {
      const result = await getReferralHistoryAPI()
      if (result.success) {
        setReferralHistory(result.data.referrals || [])
      }
    } catch (error) {
      console.error('Error fetching referral history:', error)
    } finally {
      setLoadingHistory(false)
    }
  }

  // Copy referral code to clipboard
  const handleCopyCode = async () => {
    if (!referralCode) return

    try {
      await navigator.clipboard.writeText(referralCode)
      setCopiedCode(true)
      showToast('Referral code copied to clipboard!', 'success')
      setTimeout(() => setCopiedCode(false), 2000)
    } catch (error) {
      console.error('Failed to copy code:', error)
      showToast('Failed to copy code', 'error')
    }
  }

  // Copy referral link to clipboard
  const handleCopyLink = async () => {
    if (!referralLink) return

    try {
      await navigator.clipboard.writeText(referralLink)
      setCopiedLink(true)
      showToast('Referral link copied to clipboard!', 'success')
      setTimeout(() => setCopiedLink(false), 2000)
    } catch (error) {
      console.error('Failed to copy link:', error)
      showToast('Failed to copy link', 'error')
    }
  }

  // Share on social media
  const handleShare = (platform) => {
    if (!referralLink) return

    const text = 'Check out SkillHub! Join using my referral link:'
    const encodedText = encodeURIComponent(text)
    const encodedUrl = encodeURIComponent(referralLink)

    let shareUrl = ''
    switch (platform) {
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodedText}%20${encodedUrl}`
        break
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
        break
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`
        break
      default:
        return
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400')
    }
  }

  // Validate email
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return re.test(email)
  }

  // Send invitation
  const handleSendInvitation = async (e) => {
    e.preventDefault()
    setInviteError('')

    // Validation
    if (!inviteEmail || !inviteEmail.trim()) {
      setInviteError('Email is required')
      return
    }

    if (!validateEmail(inviteEmail)) {
      setInviteError('Please enter a valid email address')
      return
    }

    setSendingInvite(true)
    try {
      const result = await sendReferralInvitationAPI(inviteEmail.trim())
      if (result.success) {
        showToast('Invitation sent successfully!', 'success')
        setInviteEmail('')
        // Refresh history to show new referral
        await fetchHistory()
        // Refresh summary to update counts
        const summaryResult = await getReferralSummaryAPI()
        if (summaryResult.success) {
          setSummary(summaryResult.data)
        }
      } else {
        setInviteError(result.error || 'Failed to send invitation')
        showToast(result.error || 'Failed to send invitation', 'error')
      }
    } catch (error) {
      console.error('Error sending invitation:', error)
      setInviteError('An error occurred. Please try again.')
      showToast('An error occurred. Please try again.', 'error')
    } finally {
      setSendingInvite(false)
    }
  }

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return ''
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

  // Format status
  const formatStatus = (status) => {
    const statusMap = {
      invited: 'Invited',
      signed_up: 'Signed Up',
      purchased: 'Purchased',
      completed: 'Completed',
    }
    return statusMap[status] || status
  }

  // Get status color
  const getStatusColor = (status) => {
    const colorMap = {
      invited: 'bg-yellow-100 text-yellow-800',
      signed_up: 'bg-blue-100 text-blue-800',
      purchased: 'bg-purple-100 text-purple-800',
      completed: 'bg-green-100 text-green-800',
    }
    return colorMap[status] || 'bg-gray-100 text-gray-800'
  }

  if (authLoading || loading) {
    return (
      <div className="px-4 sm:px-5 lg:px-6 py-5">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading referral data...</p>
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Refer & Earn</h1>
        <p className="text-gray-600">
          Share SkillHub with your friends and earn rewards.
          <br />
          Get $50 for every friend who signs up and purchases a course.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Referrals */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Total Referrals</h3>
          <p className="text-3xl font-bold text-gray-900">{summary.total_referrals || 0}</p>
        </div>

        {/* Successful */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Successful</h3>
          <p className="text-3xl font-bold text-gray-900">{summary.completed_referrals || 0}</p>
        </div>

        {/* Total Earned */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-orange-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Total Earned</h3>
          <p className="text-3xl font-bold text-gray-900">
            ${parseFloat(summary.total_earnings || '0').toFixed(2)}
          </p>
        </div>

        {/* Balance */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-600 mb-1">Balance</h3>
          <p className="text-3xl font-bold text-gray-900">
            ${parseFloat(summary.total_earnings || '0').toFixed(2)}
          </p>
        </div>
      </div>

      {/* Share Your Link Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Share Your Link</h2>

        <div className="space-y-4">
          {/* Referral Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Referral Code
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={referralCode}
                readOnly
                disabled
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-900 font-mono cursor-not-allowed opacity-75"
              />
              <button
                onClick={handleCopyCode}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Referral Link */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Referral Link
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={referralLink}
                readOnly
                disabled
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-900 text-sm cursor-not-allowed opacity-75"
              />
              <button
                onClick={handleCopyLink}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Share on Social */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Share on Social
            </label>
            <div className="flex gap-3">
              <button
                onClick={() => handleShare('whatsapp')}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                <Share2 className="h-4 w-4" />
                WhatsApp
              </button>
              <button
                onClick={() => handleShare('linkedin')}
                className="px-4 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-800 transition-colors flex items-center gap-2"
              >
                <Share2 className="h-4 w-4" />
                LinkedIn
              </button>
              <button
                onClick={() => handleShare('facebook')}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Share2 className="h-4 w-4" />
                Facebook
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Send Invitation Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Send Invitation</h2>

        <form onSubmit={handleSendInvitation}>
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="email"
                value={inviteEmail}
                onChange={(e) => {
                  setInviteEmail(e.target.value)
                  setInviteError('')
                }}
                placeholder="Friend&apos;s Email Address"
                className={`w-full px-4 py-2 border rounded-md ${
                  inviteError
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                } focus:outline-none focus:ring-2`}
              />
              {inviteError && (
                <p className="mt-1 text-sm text-red-600">{inviteError}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={sendingInvite}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sendingInvite ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Invitation
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* How It Works Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6">
          How It Works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Step 1 */}
          <div className="text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Share2 className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Share Your Link
            </h3>
            <p className="text-sm text-gray-600">
              User shares unique referral link
            </p>
          </div>

          {/* Step 2 */}
          <div className="text-center">
            <div className="bg-green-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
              <UserPlus className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Friend Signs Up
            </h3>
            <p className="text-sm text-gray-600">
              Friend signs up using the referral link
            </p>
          </div>

          {/* Step 3 */}
          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
              <ShoppingCart className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Purchase Course
            </h3>
            <p className="text-sm text-gray-600">
              Friend purchases any course
            </p>
          </div>

          {/* Step 4 */}
          <div className="text-center">
            <div className="bg-emerald-100 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Get Rewarded
            </h3>
            <p className="text-sm text-gray-600">
              Reward amount is credited instantly
            </p>
          </div>
        </div>
      </div>

      {/* Referral History Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Referral History</h2>
          <button
            onClick={fetchHistory}
            disabled={loadingHistory}
            className="text-blue-600 hover:text-blue-700 flex items-center gap-2 text-sm font-medium disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${loadingHistory ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {loadingHistory ? (
          <div className="text-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin text-blue-600 mx-auto mb-2" />
            <p className="text-gray-600">Loading history...</p>
          </div>
        ) : referralHistory.length === 0 ? (
          <div className="text-center py-12">
            <Gift className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg font-medium mb-2">No referrals yet</p>
            <p className="text-gray-500 text-sm">
              Start sharing your referral link to earn rewards!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Reward Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {referralHistory.map((referral) => (
                  <tr key={referral.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {referral.referred_email || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                          referral.status
                        )}`}
                      >
                        {formatStatus(referral.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ${parseFloat(referral.amount || '0').toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(referral.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
