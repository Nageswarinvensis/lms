# PDF Access Control - Best Practices & Standard Implementation

## 🎯 Overview

This guide explains the best and standard ways to restrict PDF access to authorized users only.

---

## 📊 Current Implementation Status

### ✅ What You Already Have:
- **Route Protection**: PDF viewer is under `/dashboard/*` route
- **Authentication Check**: Dashboard layout checks `isAuthenticated`
- **Client-side Protection**: Unauthenticated users are redirected to login

### ⚠️ Current Gap:
- **Direct URL Access**: PDF URL is exposed in iframe source
- **No Backend Validation**: No check if user is enrolled in the course
- **No Expiration**: PDF URLs don't expire

---

## 🏆 Standard Approaches (Best Practices)

### **Approach 1: Backend API with Signed/Temporary URLs** ⭐ RECOMMENDED

**How it works:**
1. Frontend requests PDF access from your backend API
2. Backend validates: user authenticated + enrolled in course
3. Backend generates temporary signed URL (expires in 15-30 minutes)
4. Frontend uses signed URL in iframe

**Implementation:**

#### Step 1: Create Backend API Endpoint

```javascript
// Backend API: GET /api/courses/:courseId/materials/pdf/:pdfId/access
// Request headers: Authorization: Bearer <token>

// Backend validates:
// 1. Token is valid
// 2. User is enrolled in course
// 3. PDF material belongs to course
// 4. Returns signed URL with expiration
```

#### Step 2: Frontend API Function

```javascript
// lib/api.js
export async function getPDFAccessUrl(token, courseId, pdfId) {
  try {
    if (!token) {
      return { success: false, error: 'Authentication token is required' }
    }

    let endpoint = `${API_BASE_URL}/lms/api/v1/courses/${courseId}/materials/pdf/${pdfId}/access`
    
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || data.message || 'Failed to get PDF access',
      }
    }

    return {
      success: true,
      signedUrl: data.signed_url, // Temporary URL valid for 15-30 min
      expiresAt: data.expires_at,
    }
  } catch (error) {
    console.error('Get PDF access error:', error)
    return {
      success: false,
      error: error.message || 'Network error',
    }
  }
}
```

#### Step 3: Update PDF Viewer Page

```jsx
// app/dashboard/my-courses/[id]/materials/pdf/[pdfId]/page.jsx
'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, FileText } from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'

export default function PDFViewerPage() {
  const params = useParams()
  const courseId = params.id
  const pdfId = params.pdfId
  const { user, isAuthenticated } = useAuth()
  const [pdfUrl, setPdfUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPDFAccess = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token || !isAuthenticated) {
          setError('Authentication required')
          setLoading(false)
          return
        }

        // Import API function
        const { getPDFAccessUrl } = await import('@/lib/api')
        
        // Request signed URL from backend
        const result = await getPDFAccessUrl(token, courseId, pdfId)
        
        if (result.success) {
          setPdfUrl(result.signedUrl)
        } else {
          setError(result.error || 'Failed to load PDF')
        }
      } catch (err) {
        console.error('Error fetching PDF access:', err)
        setError('Failed to load PDF')
      } finally {
        setLoading(false)
      }
    }

    fetchPDFAccess()
  }, [courseId, pdfId, isAuthenticated])

  // PDF metadata (can come from API too)
  const pdfMaterials = {
    '1': {
      title: 'PMP Exam Content Outline',
      description: 'PMP Certification Training Brochure',
    },
    '3': {
      title: 'PMP Study Guide',
      description: 'PMP Certification Training Brochure',
    }
  }

  const pdf = pdfMaterials[pdfId] || pdfMaterials['1']

  if (loading) {
    return (
      <div className="px-4 sm:px-5 lg:px-6 py-5">
        <div className="flex items-center justify-center h-96">
          <div className="text-gray-600">Loading PDF...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="px-4 sm:px-5 lg:px-6 py-5">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 sm:px-5 lg:px-6 py-5">
      {/* Back Link */}
      <Link
        href={`/dashboard/my-courses/${courseId}`}
        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 text-sm sm:text-base"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Course Materials
      </Link>

      {/* PDF Header */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 sm:p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="bg-red-500 p-3 rounded-lg">
            <FileText className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{pdf.title}</h1>
            <p className="text-sm text-gray-600">{pdf.description}</p>
          </div>
        </div>
      </div>

      {/* PDF Viewer */}
      {pdfUrl && (
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 sm:p-6">
          <div className="w-full" style={{ height: '80vh', minHeight: '600px' }}>
            <iframe
              src={`https://docs.google.com/gview?url=${encodeURIComponent(pdfUrl)}&embedded=true`}
              className="w-full h-full border-0 rounded-lg"
              title={pdf.title}
              allow="fullscreen"
            />
          </div>
        </div>
      )}
    </div>
  )
}
```

**Backend Response Example:**
```json
{
  "signed_url": "https://storage.example.com/pdfs/course-1-material-1.pdf?signature=abc123&expires=1234567890",
  "expires_at": "2025-12-12T12:00:00Z"
}
```

**Benefits:**
- ✅ Secure - Backend validates access
- ✅ Temporary URLs expire automatically
- ✅ Can revoke access instantly
- ✅ Standard industry practice

---

### **Approach 2: Server-Side Proxy** ⭐ ALTERNATIVE

**How it works:**
1. PDFs stored securely (not directly accessible)
2. Backend serves PDFs through proxy endpoint
3. Backend validates user access before serving file
4. Frontend requests from your backend, not direct URL

**Implementation:**

#### Backend Proxy Endpoint

```javascript
// Backend: GET /api/courses/:courseId/materials/pdf/:pdfId
// Headers: Authorization: Bearer <token>

// Backend:
// 1. Validates token
// 2. Checks user enrollment
// 3. Fetches PDF from secure storage
// 4. Streams PDF to user with proper headers
```

#### Frontend

```jsx
// Use your backend URL instead of direct PDF URL
const proxyUrl = `${API_BASE_URL}/lms/api/v1/courses/${courseId}/materials/pdf/${pdfId}`

<iframe
  src={`https://docs.google.com/gview?url=${encodeURIComponent(proxyUrl + '?token=' + token)}&embedded=true`}
/>
```

**Benefits:**
- ✅ Full control over access
- ✅ No exposed PDF URLs
- ✅ Can log access
- ⚠️ More server load (serving files)

---

### **Approach 3: Token-Based Direct Access** (Simpler but less secure)

**How it works:**
1. Include user token in PDF request
2. PDF server validates token before serving
3. Direct URL but with authentication

**Implementation:**

```jsx
const token = localStorage.getItem('token')
const pdfUrl = `${baseUrl}/pdfs/${pdfId}?token=${token}`

// Backend validates token and serves PDF
```

**Benefits:**
- ✅ Simple implementation
- ⚠️ Token exposed in URL
- ⚠️ Less secure than signed URLs

---

## 🔐 Recommended Security Layers

### **Multi-Layer Protection:**

1. **Client-Side Route Protection** ✅ (Already have)
   - Dashboard layout checks authentication
   - Redirects to login if not authenticated

2. **Backend Access Validation** ⭐ (RECOMMENDED TO ADD)
   - Validate user is enrolled in course
   - Check user has access to specific material
   - Generate temporary signed URLs

3. **PDF Storage Security**
   - Store PDFs in private storage (S3, etc.)
   - Not directly accessible via public URL
   - Only accessible through signed URLs

4. **Rate Limiting** (Optional)
   - Limit PDF access requests per user
   - Prevent abuse

---

## 📝 Implementation Checklist

### Current Status:
- [x] Route protection (client-side)
- [x] Authentication check
- [ ] Backend API for PDF access validation
- [ ] Signed/temporary URLs
- [ ] Course enrollment validation
- [ ] PDF URL expiration

### Recommended Next Steps:

1. **Create Backend API Endpoint**
   ```
   GET /lms/api/v1/courses/:courseId/materials/pdf/:pdfId/access
   ```

2. **Backend Validation Logic:**
   - Validate JWT token
   - Check user enrollment in course
   - Verify PDF belongs to course
   - Generate signed URL (expires in 30 min)

3. **Update Frontend:**
   - Add `getPDFAccessUrl()` API function
   - Update PDF viewer to fetch signed URL
   - Handle loading and error states

---

## 🎯 Best Practice Summary

**For Production, Use:**
1. ✅ **Signed/Temporary URLs** (Approach 1) - Most secure
2. ✅ **Backend validation** - Always validate access on backend
3. ✅ **Short expiration** - URLs expire in 15-30 minutes
4. ✅ **Course enrollment check** - Verify user is enrolled

**Security Principles:**
- Never trust client-side checks alone
- Always validate on backend
- Use temporary/signed URLs
- Store PDFs in private storage
- Log access for audit

---

## 💡 Example: Complete Secure Implementation

### Backend API Endpoint (Pseudocode)

```javascript
// Backend: GET /api/courses/:courseId/materials/pdf/:pdfId/access
app.get('/api/courses/:courseId/materials/pdf/:pdfId/access', authenticate, async (req, res) => {
  const { courseId, pdfId } = req.params
  const userId = req.user.id // From JWT token

  // 1. Validate user is enrolled in course
  const enrollment = await checkEnrollment(userId, courseId)
  if (!enrollment) {
    return res.status(403).json({ error: 'Not enrolled in this course' })
  }

  // 2. Validate PDF belongs to course
  const material = await getCourseMaterial(courseId, pdfId)
  if (!material || material.type !== 'pdf') {
    return res.status(404).json({ error: 'PDF not found' })
  }

  // 3. Generate signed URL (expires in 30 minutes)
  const signedUrl = generateSignedUrl(material.pdfPath, {
    expiresIn: 1800, // 30 minutes
    userId: userId,
  })

  // 4. Log access
  await logPDFAccess(userId, courseId, pdfId)

  // 5. Return signed URL
  res.json({
    signed_url: signedUrl,
    expires_at: new Date(Date.now() + 1800000).toISOString(),
  })
})
```

### Frontend Implementation (Complete)

See Approach 1 above for complete frontend code.

---

## 🚀 Quick Implementation Guide

1. **Ask your backend team to create:**
   - Endpoint: `GET /lms/api/v1/courses/:courseId/materials/pdf/:pdfId/access`
   - Validates: Token + Enrollment + Material access
   - Returns: Signed URL with expiration

2. **Update frontend:**
   - Add `getPDFAccessUrl()` to `lib/api.js`
   - Update PDF viewer page to fetch signed URL
   - Add loading and error states

3. **Test:**
   - Access PDF without login (should fail)
   - Access PDF for non-enrolled course (should fail)
   - Access PDF with valid enrollment (should work)
   - Wait 30 minutes and try again (should fail - expired)

---

This is the industry-standard approach for securing PDF access in learning management systems!

