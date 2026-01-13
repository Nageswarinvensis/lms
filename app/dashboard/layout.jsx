'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { useTheme } from '@/contexts/theme-context'
import Link from 'next/link'
import { 
  LayoutDashboard, 
  BookOpen, 
  ShoppingCart, 
  Calendar, 
  Users, 
  Gift, 
  Settings, 
  HelpCircle, 
  LogOut,
  ArrowRight,
  Menu,
  X,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  User,
  Home
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

export default function DashboardLayout({ children }) {
  const { isAuthenticated, loading, logout, user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const router = useRouter()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [notifications] = useState(3) // Mock notification count

  useEffect(() => {
    // Only redirect to login if truly not authenticated
    // Don't redirect if session exists in localStorage (auth context might be loading)
    if (!loading && !isAuthenticated) {
      // Check localStorage directly - if session exists, don't redirect
      const storedUser = localStorage.getItem('user')
      const storedToken = localStorage.getItem('token')
      const activeTenant = localStorage.getItem('active_tenant')
      
      // If session exists in localStorage, wait for auth context to update
      if (storedUser && storedToken) {
        console.log('🔵 [LMS] Session exists in localStorage, waiting for auth context to update...')
        // Give auth context more time to load the session (up to 3 seconds)
        const checkInterval = setInterval(() => {
          if (isAuthenticated) {
            clearInterval(checkInterval)
          }
        }, 100)
        
        setTimeout(() => {
          clearInterval(checkInterval)
          // If still not authenticated after 3 seconds, but session exists, don't redirect
          // Auth context might be slow, but session is there
        }, 3000)
        
        return
      }
      
      // Also check tenant-specific session
      if (activeTenant) {
        const tenantSessionKey = `lms_session_${activeTenant}`
        const tenantSession = localStorage.getItem(tenantSessionKey)
        if (tenantSession) {
          console.log('🔵 [LMS] Tenant session exists, waiting for auth context to update...')
          // Same wait logic as above
          return
        }
      }
      
      // No session found anywhere - redirect to login
      console.log('❌ [LMS] No session found, redirecting to login')
      router.replace('/login')
    }
  }, [isAuthenticated, loading, router])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-600">Loading...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null // Will redirect
  }

  const isActive = (path) => {
    if (path === '/dashboard') {
      return pathname === '/dashboard'
    }
    return pathname?.startsWith(path)
  }

  const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/my-courses', label: 'My Courses', icon: BookOpen },
    { href: '/dashboard/orders', label: 'My Purchases', icon: ShoppingCart },
    { href: '/dashboard/my-training', label: 'Training Schedule', icon: Calendar },
    { href: '/dashboard/referrals', label: 'Referrals', icon: Users },
    { href: '/dashboard/loyalty-points', label: 'Loyalty Points', icon: Gift },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    { href: '/dashboard/support', label: 'Support', icon: HelpCircle },
  ]

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-900">
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside className={cn(
        "fixed lg:static inset-y-0 left-0 z-50",
        "bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col",
        "transform transition-all duration-300 ease-in-out",
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        sidebarCollapsed ? 'lg:w-20' : 'lg:w-64',
        "w-64"
      )}>
        {/* Logo - Fixed height to match header */}
        <div className="h-20 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 sm:px-5 lg:px-6">
          {!sidebarCollapsed && (
            <Link href="/dashboard" className="flex items-center">
              <img 
                src="https://www.invensislearning.com/static/images/invensis-learning-logo.svg" 
                alt="Invensis Learning" 
                width={156} 
                height={38}
                className="h-auto max-w-[120px] sm:max-w-[140px] lg:max-w-[156px]"
              />
            </Link>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:flex p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              aria-label="Toggle sidebar"
            >
              {sidebarCollapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
              aria-label="Close menu"
            >
              <X className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-3 sm:p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                title={sidebarCollapsed ? item.label : ''}
                className={cn(
                  "flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg transition-colors text-sm sm:text-base",
                  "justify-center lg:justify-start",
                  active
                    ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Sign Out */}
        <div className="p-3 sm:p-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={logout}
            className={cn(
              "w-full flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg transition-colors text-sm sm:text-base",
              "justify-center lg:justify-start",
              "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-red-600 dark:hover:text-red-400"
            )}
          >
            <ArrowRight className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 w-full lg:w-auto">
        {/* Top Header Bar - Fixed height to match sidebar logo */}
        <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 sm:px-5 lg:px-6 h-20 flex items-center">
          <div className="flex items-center justify-between w-full gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5 sm:h-6 sm:w-6" />
            </button>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                />
                <kbd className="absolute right-3 top-1/2 transform -translate-y-1/2 hidden lg:flex items-center gap-1 px-2 py-1 text-xs font-semibold text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-gray-600 rounded border border-gray-300 dark:border-gray-500">
                  <span>⌘</span>K
                </kbd>
              </div>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-2 sm:gap-3 ml-auto">
              {/* Notifications */}
              <button
                className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {notifications > 0 && (
                  <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full border-2 border-white dark:border-gray-800"></span>
                )}
              </button>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>

              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  aria-label="User menu"
                >
                  <div className="h-8 w-8 rounded-full bg-blue-600 dark:bg-blue-500 flex items-center justify-center text-white text-sm font-medium">
                    {user?.name?.charAt(0)?.toUpperCase() || <User className="h-4 w-4" />}
                  </div>
                </button>

                {/* User Dropdown */}
                {userMenuOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20 py-1">
                      <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{user?.name || 'User'}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{user?.email || ''}</p>
                      </div>
                      <button
                        onClick={() => {
                          setUserMenuOpen(false)
                          router.push('/dashboard/settings')
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        Settings
                      </button>
                      <button
                        onClick={() => {
                          setUserMenuOpen(false)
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
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                      >
                        <Home className="h-4 w-4" />
                        Website Home
                      </button>
                      <button
                        onClick={() => {
                          setUserMenuOpen(false)
                          logout()
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
          <div className="w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
