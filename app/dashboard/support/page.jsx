'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import {
  getSupportTicketsAPI,
  createSupportTicketAPI,
  updateSupportTicketAPI,
} from '@/lib/api'
import {
  HelpCircle,
  MessageCircle,
  Mail,
  Phone,
  Plus,
  ChevronDown,
  ChevronUp,
  Search,
  Send,
  X,
  Clock,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react'

export default function SupportPage() {
  const { user, isAuthenticated } = useAuth()
  const { toast, showToast, hideToast } = useToast()

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingTicket, setEditingTicket] = useState(null)

  // Form state
  const [formData, setFormData] = useState({
    subject: '',
    category: 'General',
    priority: 'Medium',
    message: '',
    status: 'open',
  })
  const [formErrors, setFormErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // FAQ state
  const [openFAQ, setOpenFAQ] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')

  // Support tickets state
  const [tickets, setTickets] = useState([])
  const [loadingTickets, setLoadingTickets] = useState(true)

  // Fetch tickets on mount
  useEffect(() => {
    if (isAuthenticated) {
      fetchTickets()
    }
  }, [isAuthenticated])

  // Format relative time (e.g., "10 min ago", "1 day ago")
  const formatRelativeTime = (createdAt, updatedAt) => {
    const dateString = updatedAt || createdAt
    if (!dateString) return ''

    try {
      const date = new Date(dateString)
      const now = new Date()
      const diffInSeconds = Math.floor((now - date) / 1000)

      // Format date and time
      const dateStr = date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
      })
      const timeStr = date.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
      const dateTimeStr = `${dateStr}, ${timeStr}`

      // Calculate relative time
      let relativeTime = ''
      
      // Less than a minute
      if (diffInSeconds < 60) {
        relativeTime = 'Just now'
      }
      // Less than an hour
      else {
        const diffInMinutes = Math.floor(diffInSeconds / 60)
        if (diffInMinutes < 60) {
          relativeTime = `${diffInMinutes} min ago`
        }
        // Less than a day
        else {
          const diffInHours = Math.floor(diffInMinutes / 60)
          if (diffInHours < 24) {
            relativeTime = `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`
          }
          // Less than a week
          else {
            const diffInDays = Math.floor(diffInHours / 24)
            if (diffInDays < 7) {
              relativeTime = `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`
            }
            // Less than a month
            else {
              const diffInWeeks = Math.floor(diffInDays / 7)
              if (diffInWeeks < 4) {
                relativeTime = `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`
              }
              // Less than a year
              else {
                const diffInMonths = Math.floor(diffInDays / 30)
                if (diffInMonths < 12) {
                  relativeTime = `${diffInMonths} month${diffInMonths > 1 ? 's' : ''} ago`
                }
                // More than a year
                else {
                  const diffInYears = Math.floor(diffInDays / 365)
                  relativeTime = `${diffInYears} year${diffInYears > 1 ? 's' : ''} ago`
                }
              }
            }
          }
        }
      }

      return `${dateTimeStr}, ${relativeTime}`
    } catch (error) {
      return dateString
    }
  }

  // Format date and time for display (fallback)
  const formatDate = (dateString) => {
    if (!dateString) return ''
    try {
      const date = new Date(dateString)
      const dateStr = date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
      })
      const timeStr = date.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
      return `${dateStr}, ${timeStr}`
    } catch (error) {
      return dateString
    }
  }

  // Format ticket number
  const formatTicketNumber = (id, createdAt) => {
    if (!id) return 'TKT-XXXXXX-XXX'
    try {
      const date = createdAt ? new Date(createdAt) : new Date()
      const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
      return `TKT-${dateStr}-${id}`
    } catch (error) {
      return `TKT-${id}`
    }
  }

  // Format status for display
  const formatStatus = (status) => {
    if (!status) return 'Open'
    const statusMap = {
      open: 'Open',
      in_progress: 'In progress',
      resolved: 'Resolved',
      closed: 'Closed',
    }
    return statusMap[status.toLowerCase()] || status
  }

  // Format category for display
  const formatCategory = (category) => {
    if (!category) return 'General'
    return category.charAt(0).toUpperCase() + category.slice(1)
  }

  // Format priority for display
  const formatPriority = (priority) => {
    if (!priority) return 'Medium'
    return priority.charAt(0).toUpperCase() + priority.slice(1)
  }

  // Fetch tickets from API
  const fetchTickets = async () => {
    setLoadingTickets(true)
    try {
      const result = await getSupportTicketsAPI()
      if (result.success && result.data) {
        // Map API response to UI format
        const formattedTickets = (result.data.support_tickets || []).map((ticket) => ({
          id: ticket.id,
          title: ticket.subject || 'No subject',
          ticketNumber: formatTicketNumber(ticket.id, ticket.created_at),
          description: ticket.message || '',
          category: formatCategory(ticket.category),
          priority: formatPriority(ticket.priority),
          date: formatRelativeTime(ticket.created_at, ticket.updated_at),
          status: formatStatus(ticket.status),
          rawStatus: ticket.status,
          createdAt: ticket.created_at,
          updatedAt: ticket.updated_at,
        }))
        setTickets(formattedTickets)
      } else {
        setTickets([])
        if (result.error) {
          console.error('Error fetching tickets:', result.error)
        }
      }
    } catch (error) {
      console.error('Error fetching tickets:', error)
      setTickets([])
    } finally {
      setLoadingTickets(false)
    }
  }

  // FAQ data
  const faqs = [
    {
      id: 1,
      question: 'How do I access my course materials?',
      answer: 'Once you enroll in a course, you can access all course materials from the "My Courses" section in your dashboard. Simply click on the course you want to access, and you will find all videos, PDFs, and other resources organized by modules.',
    },
    {
      id: 2,
      question: 'How do loyalty points work?',
      answer: 'You earn 10 loyalty points for every dollar spent on courses. Points never expire and can be redeemed for discounts. Use 100 points to get $1 off your next purchase. You can view your points balance and history in the "Loyalty Points" section of your dashboard.',
    },
    {
      id: 3,
      question: 'Can I reschedule my training session?',
      answer: 'Yes, you can reschedule your training session up to 48 hours before the scheduled time. Please contact our support team or use the reschedule option in your course dashboard. Rescheduling requests made less than 48 hours before the session may be subject to availability.',
    },
    {
      id: 4,
      question: 'How does the referral program work?',
      answer: 'Share your unique referral link with friends. When they sign up and purchase a course using your link, you earn $50 in rewards. You can track your referrals and earnings in the "Refer & Earn" section of your dashboard.',
    },
    {
      id: 5,
      question: 'What is the refund policy?',
      answer: 'We offer a 30-day money-back guarantee for all courses. If you are not satisfied with your purchase, you can request a full refund within 30 days of enrollment. Refund requests can be submitted through the support center or by contacting our support team.',
    },
    {
      id: 6,
      question: 'How do I change my password?',
      answer: 'You can change your password from the Settings page in your dashboard. Go to Dashboard → Settings → Change Password. You will need to enter your current password and create a new password. Make sure your new password is at least 8 characters long and includes a mix of letters, numbers, and special characters.',
    },
  ]

  // Filter FAQs based on search
  const filteredFAQs = faqs.filter((faq) =>
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Toggle FAQ
  const toggleFAQ = (id) => {
    setOpenFAQ(openFAQ === id ? null : id)
  }

  // Open modal
  const openModal = () => {
    setIsModalOpen(true)
    // Auto-fill user data if logged in
    if (isAuthenticated && user) {
      // User data is already available, no need to set in form
    }
  }

  // Close modal
  const closeModal = () => {
    setIsModalOpen(false)
    setFormData({
      subject: '',
      category: 'General',
      priority: 'Medium',
      message: '',
      status: 'open',
    })
    setFormErrors({})
  }

  // Open edit modal
  const openEditModal = (ticket) => {
    setEditingTicket(ticket)
    // Set status based on rawStatus, default to 'open'
    const currentStatus = ticket.rawStatus?.toLowerCase() || 'open'
    setFormData({
      subject: ticket.title || '',
      category: ticket.category || 'General',
      priority: ticket.priority || 'Medium',
      message: ticket.description || '',
      status: currentStatus === 'open' ? 'open' : 'open', // Default to open, user can change to closed
    })
    setFormErrors({})
    setIsEditModalOpen(true)
  }

  // Close edit modal
  const closeEditModal = () => {
    setIsEditModalOpen(false)
    setEditingTicket(null)
    setFormData({
      subject: '',
      category: 'General',
      priority: 'Medium',
      message: '',
      status: 'open',
    })
    setFormErrors({})
  }

  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    // Clear error for this field
    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: '',
      }))
    }
  }

  // Validate form
  const validateForm = () => {
    const errors = {}
    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required'
    }
    if (!formData.message.trim()) {
      errors.message = 'Message is required'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Handle form submission (create)
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    try {
      const result = await createSupportTicketAPI({
        subject: formData.subject,
        category: formData.category,
        priority: formData.priority,
        message: formData.message,
      })

      if (result.success) {
        // Show success message
        showToast(
          'Your message has been sent. Our support team will contact you shortly.',
          'success'
        )

        // Close modal and reset form
        closeModal()

        // Refresh tickets list to show the new ticket
        await fetchTickets()
      } else {
        showToast(result.error || 'Failed to submit ticket. Please try again.', 'error')
      }
    } catch (error) {
      console.error('Error submitting ticket:', error)
      showToast('Failed to submit ticket. Please try again.', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle edit form submission
  const handleEditSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) {
      return
    }

    if (!editingTicket) {
      return
    }

    setIsSubmitting(true)
    try {
      const updateData = {
        subject: formData.subject,
        category: formData.category,
        priority: formData.priority,
        message: formData.message,
      }
      
      // Only include status if it's changed to 'closed'
      // Users can only change status from 'open' to 'closed'
      if (formData.status === 'closed') {
        updateData.status = 'closed'
      }
      
      const result = await updateSupportTicketAPI(editingTicket.id, updateData)

      if (result.success) {
        // Show success message
        showToast('Ticket updated successfully.', 'success')

        // Close modal and reset form
        closeEditModal()

        // Refresh tickets list to show updated ticket
        await fetchTickets()
      } else {
        showToast(result.error || 'Failed to update ticket. Please try again.', 'error')
      }
    } catch (error) {
      console.error('Error updating ticket:', error)
      showToast('Failed to update ticket. Please try again.', 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Get status badge color
  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase() || ''
    switch (statusLower) {
      case 'resolved':
      case 'closed':
        return 'bg-green-100 text-green-800'
      case 'in progress':
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800'
      case 'open':
      case 'pending':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // Get priority badge color
  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'low':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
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
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Support Center</h1>
          <p className="text-gray-600">
            Get help and find answers to your questions
          </p>
        </div>
        <Button onClick={openModal} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          New Ticket
        </Button>
      </div>

      {/* About Invensis Learning Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 sm:p-8 mb-8 text-white">
        <h2 className="text-xl sm:text-2xl font-bold mb-4">About Invensis Learning</h2>
        <p className="text-white/90 leading-relaxed">
          Invensis Learning is a leading corporate training provider specializing in skill
          intelligence and professional development. We help organizations and individuals
          bridge skill gaps through comprehensive training programs, certifications, and
          hands-on learning experiences. Our multi-tenant skill intelligence platform enables
          HR and L&D teams to set up skills, competencies, tasks, and projects, create skill
          matrices, and identify development opportunities for their workforce.
        </p>
      </div>

      {/* Support Channels Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Live Chat */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <MessageCircle className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Live Chat</h3>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            Chat with our support team in real-time
          </p>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => showToast('Live chat will be available soon', 'success')}
          >
            Start Chat
          </Button>
        </div>

        {/* Email Support */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <Mail className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Email Support</h3>
          </div>
          <p className="text-sm text-gray-600 mb-2">
            <a
              href="mailto:support@skillhub.com"
              className="text-blue-600 hover:underline"
            >
              support@skillhub.com
            </a>
          </p>
          <p className="text-xs text-gray-500">Response within 24 hours</p>
        </div>

        {/* Phone Support */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Phone className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Phone Support</h3>
          </div>
          <p className="text-sm text-gray-600 mb-2">
            <a
              href="tel:+1-800-123-4567"
              className="text-blue-600 hover:underline"
            >
              +1-800-123-4567
            </a>
          </p>
          <p className="text-xs text-gray-500">Mon-Fri, 9 AM - 6 PM EST</p>
        </div>
      </div>

      {/* Frequently Asked Questions Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8">
        <div className="flex items-center gap-2 mb-6">
          <HelpCircle className="h-6 w-6 text-gray-600" />
          <h2 className="text-xl font-semibold text-gray-900">
            Frequently Asked Questions
          </h2>
        </div>

        {/* Search Bar inside FAQ Section */}
        <div className="relative mb-6">
          <input
            type="text"
            placeholder="Search FAQs and help articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-3 pl-10 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Clear search"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* FAQ List */}
        {filteredFAQs.length === 0 && searchQuery ? (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">No results found. Please contact support.</p>
            <Button
              variant="outline"
              onClick={() => setSearchQuery('')}
              className="flex items-center gap-2 mx-auto"
            >
              <X className="h-4 w-4" />
              Clear Search
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFAQs.map((faq) => (
              <div
                key={faq.id}
                className="border border-gray-200 rounded-lg overflow-hidden"
              >
                <button
                  onClick={() => toggleFAQ(faq.id)}
                  className="w-full px-4 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                >
                  <span className="font-medium text-gray-900">{faq.question}</span>
                  {openFAQ === faq.id ? (
                    <ChevronUp className="h-5 w-5 text-gray-500 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-500 flex-shrink-0" />
                  )}
                </button>
                {openFAQ === faq.id && (
                  <div className="px-4 pb-4 text-gray-600 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* My Support Tickets Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">My Support Tickets</h2>
          {!loadingTickets && (
            <button
              onClick={fetchTickets}
              className="text-gray-600 hover:text-gray-900 transition-colors"
              title="Refresh tickets"
            >
              <RefreshCw className="h-5 w-5" />
            </button>
          )}
        </div>
        {loadingTickets ? (
          <div className="text-center py-12">
            <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading tickets...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-2">No support tickets yet</p>
            <p className="text-sm text-gray-500 mb-4">
              Create a new ticket to get help from our support team
            </p>
            <Button onClick={openModal} className="flex items-center gap-2 mx-auto">
              <Plus className="h-4 w-4" />
              Create Your First Ticket
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => {
              // Check if ticket status is "open" (case-insensitive)
              const rawStatus = ticket.rawStatus || ticket.status || ''
              const isOpen = rawStatus.toLowerCase() === 'open'
              
              // Debug log (remove in production)
              if (ticket.id) {
                console.log('Ticket:', {
                  id: ticket.id,
                  title: ticket.title,
                  rawStatus: ticket.rawStatus,
                  status: ticket.status,
                  isOpen: isOpen,
                })
              }
              
              return (
                <div
                  key={ticket.id}
                  className="border border-gray-200 rounded-lg p-5 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {ticket.title}
                      </h3>
                      <p className="text-sm text-gray-500 mb-2">
                        {ticket.ticketNumber}
                      </p>
                      <p className="text-sm text-gray-600 mb-3">{ticket.description}</p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                        <span className="px-2 py-1 bg-gray-100 rounded">
                          {ticket.category}
                        </span>
                        <span
                          className={`px-2 py-1 rounded ${getPriorityColor(
                            ticket.priority
                          )}`}
                        >
                          {ticket.priority} Priority
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {ticket.date}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {isOpen && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(ticket)}
                          className="flex items-center gap-2"
                        >
                          Edit
                        </Button>
                      )}
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          ticket.status
                        )}`}
                      >
                        {ticket.status}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Create Support Ticket Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Create Support Ticket</h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Subject */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  placeholder="Brief description of your issue"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    formErrors.subject ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {formErrors.subject && (
                  <p className="mt-1 text-sm text-red-500">{formErrors.subject}</p>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="General">General</option>
                  <option value="Technical">Technical</option>
                  <option value="Billing">Billing</option>
                  <option value="Courses">Courses</option>
                  <option value="Account">Account</option>
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              {/* Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows={6}
                  placeholder="Provide detailed information about your issue"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                    formErrors.message ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {formErrors.message && (
                  <p className="mt-1 text-sm text-red-500">{formErrors.message}</p>
                )}
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="flex items-center gap-2">
                  {isSubmitting ? (
                    <>
                      <Clock className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Submit Ticket
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Support Ticket Modal */}
      {isEditModalOpen && editingTicket && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Edit Support Ticket</h2>
              <button
                onClick={closeEditModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-6">
              {/* Subject */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  placeholder="Brief description of your issue"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    formErrors.subject ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {formErrors.subject && (
                  <p className="mt-1 text-sm text-red-500">{formErrors.subject}</p>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="General">General</option>
                  <option value="Technical">Technical</option>
                  <option value="Billing">Billing</option>
                  <option value="Courses">Courses</option>
                  <option value="Account">Account</option>
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Priority
                </label>
                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              {/* Status - Only show if ticket is open */}
              {editingTicket && editingTicket.rawStatus?.toLowerCase() === 'open' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="open">Open</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              )}

              {/* Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows={6}
                  placeholder="Provide detailed information about your issue"
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none ${
                    formErrors.message ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {formErrors.message && (
                  <p className="mt-1 text-sm text-red-500">{formErrors.message}</p>
                )}
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeEditModal}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="flex items-center gap-2">
                  {isSubmitting ? (
                    <>
                      <Clock className="h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Update Ticket
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
