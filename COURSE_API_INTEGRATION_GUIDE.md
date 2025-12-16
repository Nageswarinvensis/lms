# Course API Integration Guide - Complete Flow

## 📋 Overview

This guide documents the complete API integration flow for the course module, from the courses list page through to PDF viewing with navigation controls.

---

## 🔄 Complete Flow Diagram

```
User Login
    ↓
My Courses Page (/dashboard/my-courses)
    ├─→ Calls: GET /lms/api/v1/customers/courses
    ├─→ Displays: Course cards with images, progress, status
    └─→ User clicks "View Course Materials"
         ↓
Course Detail Page (/dashboard/my-courses/[id])
    ├─→ Calls: GET /lms/api/v1/customers/courses/:id
    ├─→ Calls: GET /lms/api/v1/customers/courses/:id/materials
    ├─→ Displays: Course info + Materials list
    └─→ User clicks on PDF material
         ↓
PDF Viewer Page (/dashboard/my-courses/[id]/materials/pdf/[pdfId])
    ├─→ Calls: GET /lms/api/v1/customers/courses/:id/materials/pdf/:pdfId/access
    ├─→ Gets: Signed PDF URL (S3 or direct)
    ├─→ Loads: PDF using PDF.js library
    └─→ Displays: PDF with Next/Prev navigation (90% viewport)
```

---

## 🔌 API Endpoints

### 1. Get User's Courses

**Endpoint:** `GET /lms/api/v1/customers/courses`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Expected Response:**
```json
{
  "success": true,
  "courses": [
    {
      "id": 1,
      "title": "Project Management Professional (PMP)",
      "description": "Comprehensive PMP certification training...",
      "duration": "40h",
      "daysLeft": 335,
      "progress": 45,
      "status": "active",
      "image": "https://alpha.invensislearning.com/storage/new_service_banners/pmp.webp"
    }
  ],
  "message": "Courses retrieved successfully"
}
```

**Frontend Function:** `getCoursesAPI(token)` in `lib/api.js`

---

### 2. Get Course Details

**Endpoint:** `GET /lms/api/v1/customers/courses/:courseId`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Expected Response:**
```json
{
  "success": true,
  "course": {
    "id": 2,
    "title": "Project Management Professional (PMP)",
    "description": "Comprehensive PMP certification training covering PMBOK Guide principles...",
    "duration": "40h",
    "daysLeft": 335,
    "progress": 45,
    "status": "active"
  },
  "message": "Course retrieved successfully"
}
```

**Frontend Function:** `getCourseByIdAPI(token, courseId)` in `lib/api.js`

---

### 3. Get Course Materials

**Endpoint:** `GET /lms/api/v1/customers/courses/:courseId/materials`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Expected Response:**
```json
{
  "success": true,
  "materials": [
    {
      "id": 1,
      "type": "pdf",
      "title": "PMP Exam Content Outline",
      "description": "Pdf Content"
    },
    {
      "id": 2,
      "type": "video",
      "title": "PMP Certification Training",
      "description": "Video Content"
    },
    {
      "id": 3,
      "type": "pdf",
      "title": "PMP Study Guide",
      "description": "Pdf Content"
    }
  ],
  "message": "Materials retrieved successfully"
}
```

**Frontend Function:** `getCourseMaterialsAPI(token, courseId)` in `lib/api.js`

---

### 4. Get PDF Access URL

**Endpoint:** `GET /lms/api/v1/customers/courses/:courseId/materials/pdf/:pdfId/access`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Expected Response (S3 Signed URL):**
```json
{
  "success": true,
  "pdf_url": "https://your-bucket.s3.amazonaws.com/pdfs/course-1-material-1.pdf?X-Amz-Algorithm=...&X-Amz-Expires=1800&X-Amz-Signature=...",
  "expires_at": "2025-12-12T12:30:00Z",
  "title": "PMP Exam Content Outline",
  "description": "PMP Certification Training Brochure",
  "message": "PDF access granted"
}
```

**OR (Direct URL):**
```json
{
  "success": true,
  "pdf_url": "https://invensispayalpha.invensislearning.com/storage/brochures-2025/pmp-certification-training-brochure.pdf",
  "title": "PMP Exam Content Outline",
  "description": "PMP Certification Training Brochure"
}
```

**Frontend Function:** `getPDFAccessUrlAPI(token, courseId, pdfId)` in `lib/api.js`

---

## 📁 File Structure & Implementation

### 1. API Functions (`lib/api.js`)

**Added Functions:**
- `getCoursesAPI(token)` - Fetch user's enrolled courses
- `getCourseByIdAPI(token, courseId)` - Fetch course details
- `getCourseMaterialsAPI(token, courseId)` - Fetch course materials
- `getPDFAccessUrlAPI(token, courseId, pdfId)` - Get PDF access URL

---

### 2. My Courses Page (`app/dashboard/my-courses/page.jsx`)

**Implementation:**
- ✅ Fetches courses from API on mount
- ✅ Shows loading state
- ✅ Handles errors gracefully
- ✅ Falls back to sample data if API fails (for development)
- ✅ Filters courses by status (all, active, completed, expired)
- ✅ Displays course cards with images, progress, status

**Key Code:**
```jsx
useEffect(() => {
  const fetchCourses = async () => {
    const { getCoursesAPI } = await import('@/lib/api')
    const result = await getCoursesAPI(token)
    if (result.success) {
      setCourses(result.courses || [])
    }
  }
  fetchCourses()
}, [isAuthenticated])
```

---

### 3. Course Detail Page (`app/dashboard/my-courses/[id]/page.jsx`)

**Implementation:**
- ✅ Fetches course details and materials in parallel
- ✅ Maps API materials to UI format
- ✅ Handles loading and error states
- ✅ Displays course info and materials list
- ✅ Creates proper links to PDF/video viewers

**Key Code:**
```jsx
const [courseResult, materialsResult] = await Promise.all([
  getCourseByIdAPI(token, courseId),
  getCourseMaterialsAPI(token, courseId),
])

// Map materials to UI format
const mappedMaterials = materialsResult.materials.map((material) => ({
  id: material.id,
  type: material.type?.toLowerCase() || 'pdf',
  title: material.title || material.name,
  icon: material.type === 'pdf' ? FileText : Video,
  href: `/dashboard/my-courses/${courseId}/materials/${type}/${material.id}`,
}))
```

---

### 4. PDF Viewer Page (`app/dashboard/my-courses/[id]/materials/pdf/[pdfId]/page.jsx`)

**Implementation:**
- ✅ Uses PDF.js library (loaded from CDN)
- ✅ Fetches PDF URL from backend API
- ✅ Renders PDF on canvas
- ✅ **90% viewport height** for viewing
- ✅ **Next/Previous page buttons** with navigation
- ✅ Zoom in/out controls
- ✅ Page counter (Page X of Y)
- ✅ Loading and error states

**Key Features:**
- **90% Viewport:** `maxHeight: '90vh'` on container
- **PDF.js Integration:** Loaded from CDN (no npm install needed)
- **Page Navigation:** `goToPrevPage()`, `goToNextPage()` functions
- **Canvas Rendering:** Full control over PDF display

**Key Code:**
```jsx
// Load PDF.js from CDN
const script = document.createElement('script')
script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
script.onload = () => {
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
  loadPDF()
}

// Fetch PDF URL from API
const result = await getPDFAccessUrlAPI(token, courseId, pdfId)
const pdfUrl = result.pdfUrl

// Render PDF
const pdf = await window.pdfjsLib.getDocument({ url: pdfUrl }).promise
await renderPage(pdf, pageNum, scale)

// Navigation
const goToNextPage = async () => {
  if (pageNum < totalPages && pdfDoc) {
    const newPage = pageNum + 1
    setPageNum(newPage)
    await renderPage(pdfDoc, newPage, scale)
  }
}
```

---

## 🎯 PDF Viewer Features

### Navigation Controls:

1. **Previous Page Button**
   - Disabled on first page
   - Decrements page number
   - Re-renders PDF page

2. **Next Page Button**
   - Disabled on last page
   - Increments page number
   - Re-renders PDF page

3. **Page Counter**
   - Shows: "Page X of Y"
   - Updates on navigation

4. **Zoom Controls**
   - Zoom In (+)
   - Zoom Out (-)
   - Shows current zoom percentage

5. **Viewport Size**
   - **90% of viewport height** (`maxHeight: '90vh'`)
   - Responsive width (max 100%)
   - Scrollable if content exceeds viewport

---

## 📊 Data Flow

### Courses List Page:
```
Component Mount
    ↓
Check Authentication
    ↓
Call getCoursesAPI(token)
    ↓
Backend: GET /lms/api/v1/customers/courses
    ↓
Response: { courses: [...] }
    ↓
Update State: setCourses(courses)
    ↓
Render Course Cards
```

### Course Detail Page:
```
Component Mount
    ↓
Check Authentication
    ↓
Parallel API Calls:
    ├─→ getCourseByIdAPI(token, courseId)
    └─→ getCourseMaterialsAPI(token, courseId)
    ↓
Backend Responses:
    ├─→ { course: {...} }
    └─→ { materials: [...] }
    ↓
Map Materials to UI Format
    ↓
Update States:
    ├─→ setCourse(course)
    └─→ setMaterials(mappedMaterials)
    ↓
Render Course Info + Materials List
```

### PDF Viewer Page:
```
Component Mount
    ↓
Load PDF.js Library (CDN)
    ↓
Check Authentication
    ↓
Call getPDFAccessUrlAPI(token, courseId, pdfId)
    ↓
Backend: GET /lms/api/v1/customers/courses/:id/materials/pdf/:pdfId/access
    ↓
Response: { pdf_url: "...", title: "...", description: "..." }
    ↓
Load PDF Document: pdfjsLib.getDocument({ url: pdfUrl })
    ↓
Render First Page on Canvas
    ↓
User Clicks Next/Prev
    ↓
Re-render Page on Canvas
```

---

## 🔒 Security & Access Control

### All API Calls Require:
1. **Authentication Token** in Authorization header
2. **User Enrollment Validation** (backend checks)
3. **Course Access Validation** (backend checks)

### PDF Access:
- Backend generates **signed URLs** (for S3) or validates direct URLs
- URLs can expire (temporary access)
- Backend validates user enrollment before returning URL

---

## 🧪 Testing Checklist

### Courses List Page:
- [ ] Authenticated user sees courses
- [ ] Unauthenticated user gets error
- [ ] Loading state shows
- [ ] Error handling works
- [ ] Course cards display correctly
- [ ] Filter tabs work (all, active, completed, expired)
- [ ] Clicking course navigates to detail page

### Course Detail Page:
- [ ] Course info displays correctly
- [ ] Materials list shows
- [ ] Loading state works
- [ ] Error handling works
- [ ] Clicking material navigates to viewer
- [ ] Empty materials state shows

### PDF Viewer Page:
- [ ] PDF loads from API URL
- [ ] 90% viewport height works
- [ ] Next button works (except on last page)
- [ ] Previous button works (except on first page)
- [ ] Page counter updates correctly
- [ ] Zoom controls work
- [ ] Loading state shows
- [ ] Error handling works
- [ ] Back button navigates correctly

---

## 📝 API Response Format Notes

### Course Object Structure:
```typescript
{
  id: number | string
  title: string
  description: string
  duration?: string
  daysLeft?: number
  progress?: number
  status?: 'active' | 'completed' | 'expired'
  image?: string
}
```

### Material Object Structure:
```typescript
{
  id: number | string
  type: 'pdf' | 'video'
  title: string
  description?: string
  // Optional: video_url, pdf_url, etc.
}
```

---

## 🚀 Implementation Status

### ✅ Completed:
- [x] API functions in `lib/api.js`
- [x] Courses list page API integration
- [x] Course detail page API integration
- [x] PDF viewer with PDF.js
- [x] 90% viewport implementation
- [x] Next/Previous page navigation
- [x] Zoom controls
- [x] Loading states
- [x] Error handling
- [x] Fallback data for development

### 🔄 Ready for Backend Integration:
All frontend code is ready. Backend needs to implement:
- `GET /lms/api/v1/customers/courses`
- `GET /lms/api/v1/customers/courses/:id`
- `GET /lms/api/v1/customers/courses/:id/materials`
- `GET /lms/api/v1/customers/courses/:id/materials/pdf/:pdfId/access`

---

## 💡 Notes

1. **PDF.js CDN**: No npm install needed, loads from CDN
2. **Fallback Data**: Pages have fallback data for development/testing
3. **Error Handling**: All API calls have try-catch and error states
4. **Loading States**: All pages show loading indicators
5. **Responsive**: All pages are mobile-friendly

---

This completes the end-to-end integration flow for the course module!

