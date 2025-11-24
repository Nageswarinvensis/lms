'use client'

import Link from 'next/link'
import { useState, useRef, useEffect } from 'react'
import { Menu, X, ChevronDown } from 'lucide-react'
import { UserMenu } from './user-menu'

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [allCoursesOpen, setAllCoursesOpen] = useState(false)
  const [resourcesOpen, setResourcesOpen] = useState(false)
  const allCoursesRef = useRef(null)
  const resourcesRef = useRef(null)

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (allCoursesRef.current && !allCoursesRef.current.contains(event.target)) {
        setAllCoursesOpen(false)
      }
      if (resourcesRef.current && !resourcesRef.current.contains(event.target)) {
        setResourcesOpen(false)
      }
    }

    if (allCoursesOpen || resourcesOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [allCoursesOpen, resourcesOpen])

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Left Side - Logo and All Courses */}
          <div className="flex items-center gap-6">
            {/* Logo */}
            <Link href="/" className="flex items-center">
              <img 
                src="https://www.invensislearning.com/static/images/invensis-learning-logo.svg" 
                alt="Invensis Global Learning Services" 
                width={156} 
                height={38}
                className="h-auto"
              />
            </Link>

            {/* All Courses Dropdown - Next to Logo, aligned on same line */}
            <div className="relative hidden lg:block flex items-center" ref={allCoursesRef}>
              <button
                onClick={() => setAllCoursesOpen(!allCoursesOpen)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Menu className="h-4 w-4" />
                <span>All Courses</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${allCoursesOpen ? 'rotate-180' : ''}`} />
              </button>
              {allCoursesOpen && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-2 z-50">
                  <Link 
                    href="/courses" 
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setAllCoursesOpen(false)}
                  >
                    All Courses
                  </Link>
                  <Link 
                    href="/courses/pmp" 
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setAllCoursesOpen(false)}
                  >
                    PMP Certification
                  </Link>
                  <Link 
                    href="/courses/aws" 
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setAllCoursesOpen(false)}
                  >
                    AWS Certification
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Right Side - Navigation Menu and Login */}
          <nav className="hidden lg:flex items-center gap-6 h-full">
            {/* Navigation Links */}
            <Link href="/corporate-group-training" className="text-gray-700 hover:text-blue-600 transition-colors">
              Corporate Group Training
            </Link>
            <Link href="/testimonials" className="text-gray-700 hover:text-blue-600 transition-colors">
              Testimonials
            </Link>
            <Link href="/join-as-trainer" className="text-gray-700 hover:text-blue-600 transition-colors">
              Join as a Trainer
            </Link>
            <Link href="/contact-us" className="text-gray-700 hover:text-blue-600 transition-colors">
              Contact Us
            </Link>

            {/* Resources Dropdown */}
            <div className="relative" ref={resourcesRef}>
              <button
                onClick={() => setResourcesOpen(!resourcesOpen)}
                className="flex items-center gap-1 text-gray-700 hover:text-blue-600 transition-colors"
              >
                Resources
                <ChevronDown className={`h-4 w-4 transition-transform ${resourcesOpen ? 'rotate-180' : ''}`} />
              </button>
              {resourcesOpen && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-2 z-50">
                  <Link 
                    href="/resources/blog" 
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setResourcesOpen(false)}
                  >
                    Blog
                  </Link>
                  <Link 
                    href="/resources/whitepapers" 
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setResourcesOpen(false)}
                  >
                    Whitepapers
                  </Link>
                  <Link 
                    href="/resources/webinars" 
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setResourcesOpen(false)}
                  >
                    Webinars
                  </Link>
                </div>
              )}
            </div>

            {/* Login/User Menu - No gap, directly after Resources */}
            <div className="flex items-center">
              <UserMenu />
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-gray-700 hover:text-gray-900"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 py-4">
            <nav className="flex flex-col space-y-2">
              <button
                onClick={() => setAllCoursesOpen(!allCoursesOpen)}
                className="flex items-center justify-between px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
              >
                <span className="flex items-center gap-2">
                  <Menu className="h-4 w-4" />
                  All Courses
                </span>
                <ChevronDown className={`h-4 w-4 transition-transform ${allCoursesOpen ? 'rotate-180' : ''}`} />
              </button>
              {allCoursesOpen && (
                <div className="pl-8 space-y-2">
                  <Link href="/courses" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                    All Courses
                  </Link>
                  <Link href="/courses/pmp" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                    PMP Certification
                  </Link>
                  <Link href="/courses/aws" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                    AWS Certification
                  </Link>
                </div>
              )}
              <Link href="/corporate-group-training" className="px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                Corporate Group Training
              </Link>
              <Link href="/testimonials" className="px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                Testimonials
              </Link>
              <Link href="/join-as-trainer" className="px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                Join as a Trainer
              </Link>
              <Link href="/contact-us" className="px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md">
                Contact Us
              </Link>
              <button
                onClick={() => setResourcesOpen(!resourcesOpen)}
                className="flex items-center justify-between px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-md"
              >
                Resources
                <ChevronDown className={`h-4 w-4 transition-transform ${resourcesOpen ? 'rotate-180' : ''}`} />
              </button>
              {resourcesOpen && (
                <div className="pl-8 space-y-2">
                  <Link href="/resources/blog" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                    Blog
                  </Link>
                  <Link href="/resources/whitepapers" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                    Whitepapers
                  </Link>
                  <Link href="/resources/webinars" className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 rounded-md">
                    Webinars
                  </Link>
                </div>
              )}
              
              {/* Mobile Login/User Menu - No gap, directly after Resources */}
              <div className="px-4 py-2">
                <UserMenu />
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
