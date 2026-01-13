'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { User, Mail, Phone, MapPin, Save, Loader2, Bell, Shield, Lock, Edit2, X as XIcon, Upload, Briefcase, Building2, FileText, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Toast, useToast } from '@/components/ui/toast'

export default function SettingsPage() {
  const { user, updateProfile, updateNotifications, updateTwoFA, changePassword, logout } = useAuth()
  const { toast, showToast, hideToast } = useToast()
  
  // Profile form states
  const [isEditMode, setIsEditMode] = useState(false)
  const [profileLoading, setProfileLoading] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  
  // Notification preferences states
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [notificationLoading, setNotificationLoading] = useState(false)
  const [notificationError, setNotificationError] = useState('')
  
  // Security states
  const [twoFAEnabled, setTwoFAEnabled] = useState(false)
  const [twoFALoading, setTwoFALoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    country: '',
    city: '',
    zip: '',
    gender: '',
    company_name: '',
    job_title: '',
    bio: '',
    avatar_url: ''
  })

  // Calculate profile completion percentage
  const calculateProfileCompletion = () => {
    const fields = {
      name: formData.name?.trim() || '',
      email: formData.email?.trim() || '',
      phone: formData.phone?.trim() || '',
      address: formData.address?.trim() || '',
      company_name: formData.company_name?.trim() || '',
      job_title: formData.job_title?.trim() || '',
      bio: formData.bio?.trim() || '',
      avatar: avatarPreview || formData.avatar_url || ''
    }

    // Weighted calculation
    let totalWeight = 0
    let completedWeight = 0

    // Required fields (name, email) - 40% total
    totalWeight += 25
    if (fields.name) completedWeight += 25
    
    totalWeight += 15
    if (fields.email) completedWeight += 15

    // Contact info - 25% total
    totalWeight += 12.5
    if (fields.phone) completedWeight += 12.5
    
    totalWeight += 12.5
    if (fields.address) completedWeight += 12.5

    // Professional info - 25% total
    totalWeight += 12.5
    if (fields.company_name) completedWeight += 12.5
    
    totalWeight += 12.5
    if (fields.job_title) completedWeight += 12.5

    // Personal info - 10% total
    totalWeight += 10
    if (fields.bio) completedWeight += 10

    // Avatar is bonus, doesn't count toward completion but adds visual indicator
    const percentage = totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0
    return Math.min(percentage, 100)
  }

  const profileCompletion = calculateProfileCompletion()

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        country: user.country || '',
        city: user.city || '',
        zip: user.zip || '',
        gender: user.gender || '',
        company_name: user.company_name || '',
        job_title: user.job_title || '',
        bio: user.bio || '',
        avatar_url: user.avatar_url || user.avatar || user.profile_picture_url || ''
      })
      // Set avatar preview from existing URL
      if (user.avatar_url || user.avatar || user.profile_picture_url) {
        setAvatarPreview(user.avatar_url || user.avatar || user.profile_picture_url)
      }
      // Set notification preferences from user data
      setNotificationsEnabled(user.notifications_enabled !== false)
      setTwoFAEnabled(user.two_fa === true)
    }
  }, [user])

  const handleProfileChange = (e) => {
    const { name, value } = e.target
    // Character limit for bio (500 characters)
    if (name === 'bio' && value.length > 500) {
      return
    }
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear messages when user types
    if (profileError) setProfileError('')
    if (profileSuccess) setProfileSuccess(false)
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setProfileError('Please select an image file')
        return
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setProfileError('Image size should be less than 5MB')
        return
      }
      setAvatarFile(file)
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatarPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeAvatar = () => {
    setAvatarFile(null)
    setAvatarPreview(null)
    setFormData(prev => ({
      ...prev,
      avatar_url: ''
    }))
  }

  const handleEditClick = () => {
    setIsEditMode(true)
  }

  const handleCancelEdit = () => {
    setIsEditMode(false)
    // Reset form data to original user data
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        country: user.country || '',
        city: user.city || '',
        zip: user.zip || '',
        gender: user.gender || '',
        company_name: user.company_name || '',
        job_title: user.job_title || '',
        bio: user.bio || '',
        avatar_url: user.avatar_url || user.avatar || user.profile_picture_url || ''
      })
      setAvatarFile(null)
      setAvatarPreview(user.avatar_url || user.avatar || user.profile_picture_url || null)
    }
    setProfileError('')
    setProfileSuccess(false)
  }

  const handlePasswordChange = (e) => {
    const { name, value } = e.target
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }))
    if (passwordError) setPasswordError('')
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    setProfileLoading(true)
    setProfileError('')
    setProfileSuccess(false)

    // Validation
    if (!formData.name.trim()) {
      setProfileError('Full Name is required')
      setProfileLoading(false)
      return
    }

    // Phone number validation (numeric only)
    if (formData.phone && !/^\d+$/.test(formData.phone.replace(/[\s\-\(\)]/g, ''))) {
      setProfileError('Phone number must contain only numeric characters')
      setProfileLoading(false)
      return
    }

    try {
      // Prepare data with all required fields for backend
      const updateData = {
        name: formData.name || '',
        phone: formData.phone || '',
        address: formData.address || '',
        country: formData.country || '',
        city: formData.city || '',
        zip: formData.zip || '',
        gender: formData.gender || '',
        job_title: formData.job_title || '',
        company_name: formData.company_name || '',
        bio: formData.bio || '',
        profile_picture_url: formData.avatar_url || '', // Map to backend field name
      }
      
      // Include google_id if available from user
      if (user?.google_id) {
        updateData.google_id = user.google_id
      }
      
      // If avatar file is selected, include it (will be mapped to profile_picture_url in API)
      if (avatarFile) {
        updateData.avatar = avatarFile
      }
      
      // Call updateProfile from auth context
      const result = await updateProfile(updateData)
      
      if (result.success) {
        setProfileSuccess(true)
        setIsEditMode(false)
        setAvatarFile(null)
        setTimeout(() => setProfileSuccess(false), 3000)
        showToast('Profile updated successfully', 'success', 3000)
      } else {
        setProfileError(result.error || 'Failed to update profile')
      }
    } catch (err) {
      setProfileError('An error occurred while updating your profile')
      console.error('Profile update error:', err)
    } finally {
      setProfileLoading(false)
    }
  }

  const handleNotificationToggle = async () => {
    const newValue = !notificationsEnabled
    setNotificationLoading(true)
    setNotificationError('')

    try {
      const result = await updateNotifications(newValue)
      
      if (result.success) {
        setNotificationsEnabled(newValue)
        // Show toast notification
        showToast(
          newValue 
            ? 'Notification preferences enabled' 
            : 'Notification preferences disabled',
          'success',
          3000
        )
      } else {
        setNotificationError(result.error || 'Failed to update notification preferences')
        showToast(result.error || 'Failed to update notification preferences', 'error', 4000)
      }
    } catch (err) {
      const errorMsg = 'Failed to update notification preferences'
      setNotificationError(errorMsg)
      showToast(errorMsg, 'error', 4000)
      console.error('Notification update error:', err)
    } finally {
      setNotificationLoading(false)
    }
  }

  const handleTwoFAToggle = async () => {
    const newValue = !twoFAEnabled
    setTwoFALoading(true)

    try {
      const result = await updateTwoFA(newValue)
      
      if (result.success) {
        setTwoFAEnabled(newValue)
        // Show toast notification
        showToast(
          newValue 
            ? 'Two-factor authentication enabled' 
            : 'Two-factor authentication disabled',
          'success',
          3000
        )
      } else {
        console.error('Two-FA update error:', result.error)
        // Revert toggle on error
        setTwoFAEnabled(!newValue)
        showToast(result.error || 'Failed to update two-factor authentication', 'error', 4000)
      }
    } catch (err) {
      console.error('Two-FA update error:', err)
      // Revert toggle on error
      setTwoFAEnabled(!newValue)
      showToast('Failed to update two-factor authentication', 'error', 4000)
    } finally {
      setTwoFALoading(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setPasswordLoading(true)
    setPasswordError('')

    // Trim all password values to remove whitespace
    const currentPassword = passwordData.currentPassword?.trim() || ''
    const newPassword = passwordData.newPassword?.trim() || ''
    const confirmPassword = passwordData.confirmPassword?.trim() || ''

    // Validation
    if (!currentPassword) {
      setPasswordError('Current password is required')
      setPasswordLoading(false)
      return
    }

    if (!newPassword || newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long')
      setPasswordLoading(false)
      return
    }

    if (!confirmPassword) {
      setPasswordError('Please confirm your new password')
      setPasswordLoading(false)
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match')
      setPasswordLoading(false)
      return
    }

    // Check if new password is different from current password
    if (currentPassword === newPassword) {
      setPasswordError('New password must be different from current password')
      setPasswordLoading(false)
      return
    }

    try {
      const result = await changePassword(currentPassword, newPassword, confirmPassword)
      
      if (result.success) {
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
        // Show toast notification
        showToast('Password updated successfully', 'success', 2000)
        
        // Option 1: Logout after password change (RECOMMENDED for security)
        // This ensures the user verifies their new password works
        // and prevents issues if the backend invalidates the session token
        setTimeout(async () => {
          await logout()
        }, 2000)
        
        // Option 2: Keep user logged in (Alternative - comment out Option 1 and use this)
        // Uncomment below if you want to keep the user logged in after password change
        // Note: Make sure your backend doesn't invalidate the session token after password change
        // setTimeout(() => {
        //   setPasswordSuccess(false)
        // }, 3000)
      } else {
        setPasswordError(result.error || 'Failed to update password')
        showToast(result.error || 'Failed to update password', 'error', 4000)
      }
    } catch (err) {
      setPasswordError('Failed to update password')
      console.error('Password update error:', err)
    } finally {
      setPasswordLoading(false)
    }
  }

  return (
    <>
      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          duration={toast.duration}
          onClose={hideToast}
        />
      )}
      
      <div className="px-4 sm:px-5 lg:px-6 py-4 sm:py-5">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">Profile Settings</h1>
        <p className="text-base text-gray-600 dark:text-gray-400">Manage your account preferences and security</p>
      </div>

      <div className="space-y-6">
        {/* Profile Header Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="p-6">
            <div className="flex items-center gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden border-4 border-gray-300 dark:border-gray-600">
                  {avatarPreview ? (
                    <img 
                      src={avatarPreview} 
                      alt="Profile" 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="h-12 w-12 text-gray-400" />
                  )}
                </div>
                {isEditMode && (
                  <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 transition-colors shadow-lg">
                    <Upload className="h-4 w-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              
              {/* Name and Email */}
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                  {formData.name || 'User Name'}
                </h2>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <Mail className="h-4 w-4" />
                  <span>{formData.email || 'user@example.com'}</span>
                </div>
              </div>
              
              {/* Edit Button */}
              {!isEditMode ? (
                <Button
                  type="button"
                  onClick={handleEditClick}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Edit2 className="h-4 w-4" />
                  Edit Profile
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleCancelEdit}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <XIcon className="h-4 w-4" />
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Profile Completion Progress Bar */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="p-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className={`h-5 w-5 ${
                  profileCompletion === 100 
                    ? 'text-green-600 dark:text-green-400' 
                    : 'text-gray-400 dark:text-gray-500'
                }`} />
                <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Profile Completion
                </h3>
              </div>
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {profileCompletion}%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  profileCompletion === 100
                    ? 'bg-green-600 dark:bg-green-500'
                    : profileCompletion >= 70
                    ? 'bg-blue-600 dark:bg-blue-500'
                    : profileCompletion >= 40
                    ? 'bg-yellow-500 dark:bg-yellow-500'
                    : 'bg-red-500 dark:bg-red-500'
                }`}
                style={{ width: `${profileCompletion}%` }}
              />
            </div>
            {profileCompletion < 100 && (
              <p className="mt-2 text-xs text-gray-600 dark:text-gray-400">
                Complete your profile to unlock all features and improve your experience.
              </p>
            )}
            {profileCompletion === 100 && (
              <p className="mt-2 text-xs text-green-600 dark:text-green-400 font-medium">
                🎉 Your profile is complete!
              </p>
            )}
          </div>
        </div>

        {/* Profile Information Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
                <User className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                Profile Information
              </h2>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-5">
              {/* Success Message */}
              {profileSuccess && (
                <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg">
                  Profile updated successfully!
                </div>
              )}

              {/* Error Message */}
              {profileError && (
                <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
                  {profileError}
                </div>
              )}

              {/* Full Name Field */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleProfileChange}
                  required
                  disabled={!isEditMode}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                  placeholder="John Doe"
                />
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleProfileChange}
                    required
                    disabled
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700/50 text-gray-600 dark:text-gray-400 cursor-not-allowed focus:outline-none"
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Email cannot be changed</p>
              </div>

              {/* Phone Field */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Phone className="inline h-4 w-4 mr-1" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleProfileChange}
                  disabled={!isEditMode}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                  placeholder="+1 (555) 123-4567"
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Numeric format only</p>
              </div>

              {/* Gender Field */}
              <div>
                <label htmlFor="gender" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Gender
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleProfileChange}
                  disabled={!isEditMode}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </div>

              {/* Country Field */}
              <div>
                <label htmlFor="country" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  Country
                </label>
                <input
                  type="text"
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleProfileChange}
                  disabled={!isEditMode}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                  placeholder="Enter your country"
                />
              </div>

              {/* City Field */}
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  City
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleProfileChange}
                  disabled={!isEditMode}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                  placeholder="Enter your city"
                />
              </div>

              {/* ZIP/Postal Code Field */}
              <div>
                <label htmlFor="zip" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  ZIP/Postal Code
                </label>
                <input
                  type="text"
                  id="zip"
                  name="zip"
                  value={formData.zip}
                  onChange={handleProfileChange}
                  disabled={!isEditMode}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                  placeholder="Enter your ZIP/Postal code"
                />
              </div>

              {/* Company Name Field */}
              <div>
                <label htmlFor="company_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Building2 className="inline h-4 w-4 mr-1" />
                  Company Name
                </label>
                <input
                  type="text"
                  id="company_name"
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleProfileChange}
                  disabled={!isEditMode}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                  placeholder="Enter your company name"
                />
              </div>

              {/* Job Title Field */}
              <div>
                <label htmlFor="job_title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Briefcase className="inline h-4 w-4 mr-1" />
                  Job Title
                </label>
                <input
                  type="text"
                  id="job_title"
                  name="job_title"
                  value={formData.job_title}
                  onChange={handleProfileChange}
                  disabled={!isEditMode}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                  placeholder="Enter your job title"
                />
              </div>

              {/* Bio / About Yourself Field */}
              <div>
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <FileText className="inline h-4 w-4 mr-1" />
                  Bio / About Yourself
                </label>
                <textarea
                  id="bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleProfileChange}
                  rows={4}
                  disabled={!isEditMode}
                  maxLength={500}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent resize-none disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                  placeholder="Tell us about yourself..."
                />
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {formData.bio.length}/500 characters
                </p>
              </div>

              {/* Address Field */}
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <MapPin className="inline h-4 w-4 mr-1" />
                  Address
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleProfileChange}
                  rows={3}
                  disabled={!isEditMode}
                  className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent resize-none disabled:bg-gray-50 dark:disabled:bg-gray-800 disabled:cursor-not-allowed"
                  placeholder="Enter your address"
                />
              </div>

              {/* Avatar File Info */}
              {isEditMode && avatarFile && (
                <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-lg p-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Upload className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-sm text-blue-700 dark:text-blue-400">{avatarFile.name}</span>
                  </div>
                  <button
                    type="button"
                    onClick={removeAvatar}
                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Submit Button */}
              {isEditMode && (
                <div className="flex justify-end pt-4">
                  <Button
                    type="submit"
                    disabled={profileLoading}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {profileLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Notification Preferences Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
                <Bell className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                Notification Preferences
              </h2>
            </div>

            {/* Error Message */}
            {notificationError && (
              <div className="mb-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
                {notificationError}
              </div>
            )}

            {/* Email Notifications Toggle */}
            <div className="flex items-center justify-between py-3">
              <div className="flex-1">
                <label htmlFor="email-notifications" className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                  Email Notifications
                </label>
                <p className="text-sm text-gray-600 dark:text-gray-400">Receive updates about courses and orders</p>
              </div>
              <button
                type="button"
                onClick={handleNotificationToggle}
                disabled={notificationLoading}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  notificationsEnabled ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                } ${notificationLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Security Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
                <Shield className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                Security
              </h2>
            </div>

            {/* Two-Factor Authentication Toggle */}
            <div className="flex items-center justify-between py-3 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex-1">
                <label htmlFor="two-fa" className="block text-sm font-medium text-gray-900 dark:text-gray-100 mb-1">
                  Two-Factor Authentication
                </label>
                <p className="text-sm text-gray-600 dark:text-gray-400">Add an extra layer of security</p>
              </div>
              <button
                type="button"
                onClick={handleTwoFAToggle}
                disabled={twoFALoading}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                  twoFAEnabled ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                } ${twoFALoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    twoFAEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Change Password Form */}
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">Change Password</h3>
              
              <form onSubmit={handlePasswordSubmit} className="space-y-5">
                {/* Error Message */}
                {passwordError && (
                  <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
                    {passwordError}
                  </div>
                )}

                  {/* Current Password Field */}
                  <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Current Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="password"
                      id="currentPassword"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                </div>

                {/* New Password Field */}
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                </div>

                {/* Confirm New Password Field */}
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
                      placeholder="Re-enter new password"
                    />
                  </div>
                  {/* Real-time password match indicator */}
                  {passwordData.newPassword && passwordData.confirmPassword && (
                    <p className={`mt-1 text-xs ${
                      passwordData.newPassword.trim() === passwordData.confirmPassword.trim() 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      {passwordData.newPassword.trim() === passwordData.confirmPassword.trim() 
                        ? '✓ Passwords match' 
                        : '✗ Passwords do not match'}
                    </p>
                  )}
                </div>

                {/* Update Password Button */}
                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    disabled={passwordLoading}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {passwordLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      'Update Password'
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}

