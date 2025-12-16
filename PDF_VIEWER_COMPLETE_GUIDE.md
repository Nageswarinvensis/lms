# PDF Viewer - Complete Guide: S3 Integration, Alternatives & Download Restrictions

## 📋 Table of Contents
1. [Why Google Docs Viewer?](#why-google-docs-viewer)
2. [Using S3 Bucket URLs](#using-s3-bucket-urls)
3. [Alternative PDF Viewers](#alternative-pdf-viewers)
4. [Download & Copy Restrictions](#download--copy-restrictions)
5. [Complete Integration Process](#complete-integration-process)
6. [Implementation Examples](#implementation-examples)

---

## 🔍 Why Google Docs Viewer?

### Current Implementation:
```jsx
<iframe
  src={`https://docs.google.com/gview?url=${encodeURIComponent(pdfUrl)}&embedded=true`}
/>
```

### Reasons We Use It:

#### ✅ **Advantages:**
1. **Free & No Account Required**
   - No Google account needed
   - No API key required
   - Public service

2. **Easy Implementation**
   - Just use iframe with URL
   - Works with any publicly accessible PDF URL
   - No additional libraries needed

3. **Works with S3 Buckets**
   - Can use S3 signed URLs
   - Can use public S3 URLs
   - Works with any HTTP(S) URL

4. **Mobile Friendly**
   - Responsive
   - Works on all devices

5. **No Server Load**
   - Google handles the rendering
   - No bandwidth on your server

#### ⚠️ **Limitations:**
1. **No Full Download Control**
   - Users can still access PDF URL directly
   - Browser may cache PDF
   - Google's viewer might have download options

2. **Privacy Concerns**
   - PDF URL sent to Google
   - Google can see what users view

3. **Dependency on Google**
   - Service could change/disappear
   - Rate limiting (unofficial)

4. **Limited Customization**
   - Can't customize viewer UI
   - Can't add annotations/notes

---

## 📦 Using S3 Bucket URLs

### Architecture Overview:

```
Your App
   ↓
Backend API (Validates Access)
   ↓
S3 Bucket (Stores PDFs)
   ↓
Signed URL (Temporary Access)
   ↓
Google Docs Viewer (or Alternative)
   ↓
User Views PDF
```

### S3 URL Types:

#### 1. **Public S3 URLs** (Not Recommended for Protected Content)
```
https://your-bucket.s3.amazonaws.com/pdfs/course-1-material-1.pdf
```
- ⚠️ Anyone with URL can access
- ✅ Simple to use
- ❌ No access control

#### 2. **Signed URLs** (Recommended) ⭐
```
https://your-bucket.s3.amazonaws.com/pdfs/course-1-material-1.pdf?X-Amz-Algorithm=...&X-Amz-Credential=...&X-Amz-Date=...&X-Amz-Expires=1800&X-Amz-Signature=...
```
- ✅ Temporary access (expires in 15-30 min)
- ✅ Backend controls access
- ✅ Secure
- ✅ Can use with Google Docs Viewer

### Implementation with S3 Signed URLs:

#### Backend API Endpoint:
```javascript
// Backend: GET /api/courses/:courseId/materials/pdf/:pdfId/access
app.get('/api/courses/:courseId/materials/pdf/:pdfId/access', authenticate, async (req, res) => {
  const { courseId, pdfId } = req.params
  const userId = req.user.id

  // 1. Validate enrollment
  const enrollment = await checkEnrollment(userId, courseId)
  if (!enrollment) {
    return res.status(403).json({ error: 'Not enrolled' })
  }

  // 2. Get PDF path from database
  const material = await getCourseMaterial(courseId, pdfId)
  const s3Key = `pdfs/courses/${courseId}/${pdfId}.pdf`

  // 3. Generate S3 signed URL (expires in 30 minutes)
  const signedUrl = s3.getSignedUrl('getObject', {
    Bucket: 'your-course-materials-bucket',
    Key: s3Key,
    Expires: 1800, // 30 minutes
  })

  // 4. Return signed URL
  res.json({
    signed_url: signedUrl,
    expires_at: new Date(Date.now() + 1800000).toISOString(),
  })
})
```

#### Frontend Implementation:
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
  const { isAuthenticated } = useAuth()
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

        // Fetch signed URL from your backend
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/lms/api/v1/courses/${courseId}/materials/pdf/${pdfId}/access`,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          }
        )

        const data = await response.json()

        if (!response.ok) {
          setError(data.error || 'Failed to load PDF')
        } else {
          // Use the S3 signed URL with Google Docs Viewer
          setPdfUrl(data.signed_url)
        }
      } catch (err) {
        console.error('Error fetching PDF:', err)
        setError('Failed to load PDF')
      } finally {
        setLoading(false)
      }
    }

    fetchPDFAccess()
  }, [courseId, pdfId, isAuthenticated])

  // PDF metadata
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
      <Link
        href={`/dashboard/my-courses/${courseId}`}
        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 text-sm sm:text-base"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Course Materials
      </Link>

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

      {/* Use S3 signed URL with Google Docs Viewer */}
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

---

## 🔄 Alternative PDF Viewers

### Why Consider Alternatives?

- More control over UI/UX
- Better download restrictions
- No dependency on external services
- Custom features (annotations, notes, etc.)

### Option 1: PDF.js (Mozilla) ⭐ RECOMMENDED ALTERNATIVE

**What it is:**
- Open-source PDF renderer by Mozilla
- Used in Firefox
- Full client-side control

**Installation:**
```bash
npm install pdfjs-dist
```

**Implementation:**
```jsx
// app/dashboard/my-courses/[id]/materials/pdf/[pdfId]/page.jsx
'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import * as pdfjsLib from 'pdfjs-dist'

// Set worker path
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

export default function PDFViewerPage() {
  const params = useParams()
  const canvasRef = useRef(null)
  const [pdfDoc, setPdfDoc] = useState(null)
  const [pageNum, setPageNum] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPDF = async () => {
      try {
        const token = localStorage.getItem('token')
        
        // Get signed URL from backend
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/lms/api/v1/courses/${params.id}/materials/pdf/${params.pdfId}/access`,
          {
            headers: { 'Authorization': `Bearer ${token}` },
          }
        )
        const data = await response.json()
        
        // Load PDF
        const loadingTask = pdfjsLib.getDocument(data.signed_url)
        const pdf = await loadingTask.promise
        
        setPdfDoc(pdf)
        setTotalPages(pdf.numPages)
        setLoading(false)
        
        // Render first page
        renderPage(pdf, 1)
      } catch (error) {
        console.error('Error loading PDF:', error)
        setLoading(false)
      }
    }

    loadPDF()
  }, [])

  const renderPage = async (pdf, pageNumber) => {
    const page = await pdf.getPage(pageNumber)
    const viewport = page.getViewport({ scale: 1.5 })
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    
    canvas.height = viewport.height
    canvas.width = viewport.width

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    }

    await page.render(renderContext).promise
  }

  const goToPrevPage = () => {
    if (pageNum > 1) {
      const newPage = pageNum - 1
      setPageNum(newPage)
      renderPage(pdfDoc, newPage)
    }
  }

  const goToNextPage = () => {
    if (pageNum < totalPages) {
      const newPage = pageNum + 1
      setPageNum(newPage)
      renderPage(pdfDoc, newPage)
    }
  }

  if (loading) {
    return <div>Loading PDF...</div>
  }

  return (
    <div className="p-4">
      {/* Navigation */}
      <div className="mb-4 flex items-center justify-between">
        <button onClick={goToPrevPage} disabled={pageNum <= 1}>
          Previous
        </button>
        <span>
          Page {pageNum} of {totalPages}
        </span>
        <button onClick={goToNextPage} disabled={pageNum >= totalPages}>
          Next
        </button>
      </div>

      {/* PDF Canvas */}
      <canvas ref={canvasRef} className="border border-gray-300" />
    </div>
  )
}
```

**Pros:**
- ✅ Full control over rendering
- ✅ Better download restrictions (can disable right-click, etc.)
- ✅ No external dependencies (after loading)
- ✅ Customizable UI

**Cons:**
- ⚠️ Larger bundle size (~2MB)
- ⚠️ More complex implementation
- ⚠️ Need to handle pagination yourself

---

### Option 2: React-PDF

**Installation:**
```bash
npm install react-pdf
```

**Implementation:**
```jsx
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/esm/Page/AnnotationLayer.css'
import 'react-pdf/dist/esm/Page/TextLayer.css'

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`

export default function PDFViewerPage() {
  const [numPages, setNumPages] = useState(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [pdfUrl, setPdfUrl] = useState(null)

  useEffect(() => {
    // Fetch signed URL from backend
    // ... same as before
  }, [])

  function onDocumentLoadSuccess({ numPages }) {
    setNumPages(numPages)
  }

  return (
    <div>
      <Document
        file={pdfUrl}
        onLoadSuccess={onDocumentLoadSuccess}
        loading={<div>Loading PDF...</div>}
      >
        <Page pageNumber={pageNumber} />
      </Document>
      <div>
        <button onClick={() => setPageNumber(pageNumber - 1)} disabled={pageNumber <= 1}>
          Previous
        </button>
        <span>
          Page {pageNumber} of {numPages}
        </span>
        <button onClick={() => setPageNumber(pageNumber + 1)} disabled={pageNumber >= numPages}>
          Next
        </button>
      </div>
    </div>
  )
}
```

**Pros:**
- ✅ React-friendly API
- ✅ Easier to use than PDF.js directly
- ✅ Good documentation

**Cons:**
- ⚠️ Still uses PDF.js under the hood
- ⚠️ Large bundle size

---

### Option 3: Simple Iframe (Direct S3 URL)

**Implementation:**
```jsx
// Simple iframe with S3 signed URL (no Google Docs Viewer)
<iframe
  src={pdfUrl} // Direct S3 signed URL
  className="w-full h-full"
  style={{ height: '80vh' }}
/>
```

**Pros:**
- ✅ Simplest implementation
- ✅ No external services
- ✅ Works with S3 signed URLs

**Cons:**
- ⚠️ Browser's native PDF viewer (varies by browser)
- ⚠️ Download options depend on browser
- ⚠️ Less consistent across devices

---

## 🚫 Download & Copy Restrictions

### Important: Complete Prevention is IMPOSSIBLE

**Reality Check:**
- If users can view it, they can potentially save it
- Browser DevTools can reveal URLs
- Screen capture tools work
- Browser extensions can download

**What We CAN Do:**
- Make it harder
- Discourage casual downloading
- Use temporary URLs
- Add watermarks
- Track access

---

### Restriction Techniques:

#### 1. **Disable Right-Click** (JavaScript)

```jsx
<div
  onContextMenu={(e) => e.preventDefault()}
  onDragStart={(e) => e.preventDefault()}
  onSelectStart={(e) => e.preventDefault()}
>
  <iframe src={pdfUrl} />
</div>
```

**Limitations:**
- ⚠️ Can be disabled with browser settings
- ⚠️ Doesn't work on mobile
- ⚠️ Can inspect element to get URL

---

#### 2. **Disable Text Selection**

```css
/* CSS */
.pdf-container {
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

.pdf-container * {
  pointer-events: none;
}
```

**Limitations:**
- ⚠️ Can disable in browser DevTools
- ⚠️ Screen capture still works

---

#### 3. **Use Canvas Rendering** (PDF.js)

**Advantage:**
- PDF rendered as image (harder to copy text)
- Can disable right-click on canvas
- Better control

**Implementation:**
```jsx
// Using PDF.js (already shown above)
// Canvas makes it harder to extract text
<canvas ref={canvasRef} 
  onContextMenu={(e) => e.preventDefault()}
/>
```

---

#### 4. **Watermarking**

**Backend Implementation:**
```javascript
// Add watermark to PDF on-the-fly
// Use libraries like pdf-lib, pdfkit, etc.
const addWatermark = async (pdfBuffer, userId) => {
  const pdfDoc = await PDFDocument.load(pdfBuffer)
  const pages = pdfDoc.getPages()
  
  pages.forEach((page) => {
    page.drawText(`User: ${userId}`, {
      x: 50,
      y: 50,
      size: 12,
      opacity: 0.3,
    })
  })
  
  return await pdfDoc.save()
}
```

---

#### 5. **Temporary Signed URLs** (Best Practice) ⭐

```javascript
// S3 signed URLs expire automatically
// Backend generates new URL each time
// Old URLs become invalid after expiration

// Benefits:
// - URLs expire (can't bookmark)
// - Need to be authenticated to get new URL
// - Can track access
```

---

#### 6. **Content Security Policy (CSP)**

```html
<!-- Prevent iframe downloads -->
<meta http-equiv="Content-Security-Policy" content="frame-ancestors 'self'">
```

---

#### 7. **PDF.js with Custom Controls**

```jsx
// Disable download button in PDF.js viewer
// Use custom viewer without download option
import { Document, Page, pdfjs } from 'react-pdf'

// Remove download button from viewer UI
// Only show navigation controls
```

---

### Complete Restriction Implementation (PDF.js):

```jsx
'use client'

import { useState, useEffect, useRef } from 'react'
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

export default function SecurePDFViewer({ pdfUrl }) {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const [pdfDoc, setPdfDoc] = useState(null)
  const [pageNum, setPageNum] = useState(1)
  const [totalPages, setTotalPages] = useState(0)

  useEffect(() => {
    const loadPDF = async () => {
      const loadingTask = pdfjsLib.getDocument(pdfUrl)
      const pdf = await loadingTask.promise
      setPdfDoc(pdf)
      setTotalPages(pdf.numPages)
      renderPage(pdf, 1)
    }

    loadPDF()

    // Disable right-click, text selection, drag
    const handleContextMenu = (e) => e.preventDefault()
    const handleDragStart = (e) => e.preventDefault()
    const handleSelectStart = (e) => e.preventDefault()

    const container = containerRef.current
    container?.addEventListener('contextmenu', handleContextMenu)
    container?.addEventListener('dragstart', handleDragStart)
    container?.addEventListener('selectstart', handleSelectStart)

    // Disable common keyboard shortcuts
    const handleKeyDown = (e) => {
      // Disable Ctrl+S (save), Ctrl+P (print), Ctrl+A (select all)
      if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'a'].includes(e.key.toLowerCase())) {
        e.preventDefault()
      }
      // Disable F12 (DevTools), Ctrl+Shift+I
      if (e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'I')) {
        e.preventDefault()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      container?.removeEventListener('contextmenu', handleContextMenu)
      container?.removeEventListener('dragstart', handleDragStart)
      container?.removeEventListener('selectstart', handleSelectStart)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [pdfUrl])

  const renderPage = async (pdf, pageNumber) => {
    const page = await pdf.getPage(pageNumber)
    const viewport = page.getViewport({ scale: 1.5 })
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    
    canvas.height = viewport.height
    canvas.width = viewport.width

    await page.render({
      canvasContext: context,
      viewport: viewport,
    }).promise
  }

  return (
    <div
      ref={containerRef}
      className="pdf-viewer-container"
      style={{
        userSelect: 'none',
        WebkitUserSelect: 'none',
        MozUserSelect: 'none',
        msUserSelect: 'none',
      }}
    >
      {/* Navigation */}
      <div className="flex justify-between items-center mb-4 p-2 bg-gray-100">
        <button
          onClick={() => {
            if (pageNum > 1) {
              const newPage = pageNum - 1
              setPageNum(newPage)
              renderPage(pdfDoc, newPage)
            }
          }}
          disabled={pageNum <= 1}
        >
          Previous
        </button>
        <span>Page {pageNum} of {totalPages}</span>
        <button
          onClick={() => {
            if (pageNum < totalPages) {
              const newPage = pageNum + 1
              setPageNum(newPage)
              renderPage(pdfDoc, newPage)
            }
          }}
          disabled={pageNum >= totalPages}
        >
          Next
        </button>
      </div>

      {/* PDF Canvas */}
      <canvas
        ref={canvasRef}
        className="border border-gray-300 mx-auto"
        style={{ display: 'block' }}
      />
    </div>
  )
}
```

**CSS:**
```css
.pdf-viewer-container {
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

.pdf-viewer-container * {
  -webkit-touch-callout: none;
  -webkit-user-select: none;
  -khtml-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
}
```

---

## 🔄 Complete Integration Process

### Step-by-Step Implementation:

#### Phase 1: Backend Setup

1. **S3 Bucket Configuration:**
   ```
   - Create S3 bucket for course materials
   - Set bucket to private (not public)
   - Configure CORS if needed
   - Set up IAM roles for backend access
   ```

2. **Backend API Endpoint:**
   ```javascript
   // GET /api/courses/:courseId/materials/pdf/:pdfId/access
   // Validates: Authentication + Enrollment + Material Access
   // Returns: S3 signed URL (expires in 30 min)
   ```

3. **Database Schema:**
   ```sql
   courses (id, title, ...)
   course_materials (id, course_id, type, s3_key, ...)
   enrollments (user_id, course_id, enrolled_at, ...)
   ```

#### Phase 2: Frontend Implementation

1. **Choose PDF Viewer:**
   - Option A: Google Docs Viewer (current - simplest)
   - Option B: PDF.js (more control, better restrictions)
   - Option C: React-PDF (React-friendly)

2. **Implement API Function:**
   ```javascript
   // lib/api.js
   export async function getPDFAccessUrl(token, courseId, pdfId) {
     // Fetch signed URL from backend
   }
   ```

3. **Update PDF Viewer Page:**
   ```jsx
   // app/dashboard/my-courses/[id]/materials/pdf/[pdfId]/page.jsx
   // Fetch signed URL → Use in viewer
   ```

4. **Add Restrictions (if needed):**
   - Disable right-click
   - Disable text selection
   - Use canvas rendering (PDF.js)

#### Phase 3: Testing

1. **Test Scenarios:**
   - ✅ Authenticated user can view PDF
   - ✅ Unauthenticated user gets error
   - ✅ Non-enrolled user gets error
   - ✅ Signed URL expires after 30 min
   - ✅ Download restrictions work (if implemented)

---

## 📊 Comparison Matrix

| Feature | Google Docs Viewer | PDF.js | React-PDF | Direct Iframe |
|---------|-------------------|--------|-----------|---------------|
| **Ease of Use** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Download Control** | ⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ |
| **Customization** | ⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐ |
| **Bundle Size** | 0KB | ~2MB | ~2MB | 0KB |
| **S3 Compatible** | ✅ | ✅ | ✅ | ✅ |
| **Mobile Support** | ✅ | ✅ | ✅ | ✅ |
| **Offline Support** | ❌ | ✅ | ✅ | ❌ |

---

## 🎯 Recommended Approach

### For Your Use Case (S3 + Access Control):

**Recommended: Google Docs Viewer + S3 Signed URLs**

**Why:**
- ✅ Simple implementation (already using)
- ✅ Works perfectly with S3 signed URLs
- ✅ No additional libraries
- ✅ Backend controls access (signed URLs)
- ✅ URLs expire automatically

**Implementation:**
```jsx
// 1. Frontend requests signed URL from backend
const signedUrl = await getPDFAccessUrl(token, courseId, pdfId)

// 2. Use signed URL with Google Docs Viewer
<iframe src={`https://docs.google.com/gview?url=${encodeURIComponent(signedUrl)}&embedded=true`} />
```

**Security Layers:**
1. Route protection (client-side) ✅
2. Backend validation (enrollment check) ⭐ ADD THIS
3. S3 signed URLs (temporary access) ⭐ ADD THIS
4. URL expiration (automatic) ⭐ ADD THIS

---

## 📝 Implementation Checklist

### Current Status:
- [x] Google Docs Viewer implementation
- [x] Route protection
- [ ] Backend API for PDF access
- [ ] S3 signed URL generation
- [ ] Enrollment validation
- [ ] URL expiration handling

### Next Steps:
1. **Backend:** Create API endpoint for PDF access
2. **Backend:** Integrate S3 signed URL generation
3. **Backend:** Add enrollment validation
4. **Frontend:** Update PDF viewer to fetch signed URLs
5. **Frontend:** Add loading/error states
6. **Testing:** Test all scenarios

---

## 💡 Summary

### Why Google Docs Viewer?
- Free, easy, works with S3
- Good for most use cases
- Can combine with S3 signed URLs for security

### Using S3 Buckets:
- Store PDFs in private S3 bucket
- Generate signed URLs on backend
- URLs expire automatically
- Backend controls access

### Download Restrictions:
- Complete prevention is impossible
- Can make it harder (right-click disable, canvas rendering)
- Best approach: Temporary signed URLs + access validation

### Integration Process:
1. Backend: S3 setup + API endpoint
2. Frontend: Fetch signed URLs
3. Viewer: Use signed URL with Google Docs Viewer
4. Security: Backend validates access

---

This guide covers everything you need for PDF viewer implementation with S3 integration and access control!

