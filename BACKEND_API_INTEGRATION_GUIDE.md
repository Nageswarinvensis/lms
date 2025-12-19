# Backend API Integration Guide - Complete Reference

## 📋 Overview

This document provides a **complete reference** for backend API integration. It lists all API endpoints, where they're called in the frontend, expected request/response formats, and what needs to be changed.

---

## 🔌 API Endpoints Required

### 1. Get User's Courses

**Endpoint:** `GET /lms/api/v1/customers/courses`

**Frontend Location:** 
- `lib/api.js` → `getCoursesAPI(token)` function
- `app/dashboard/my-courses/page.jsx` → Called in `useEffect`

**Request Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Expected Response:**
```json
{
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

**Alternative Response Format (also supported):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "...",
      ...
    }
  ]
}
```

**Error Response:**
```json
{
  "error": "Failed to fetch courses",
  "message": "Error message here"
}
```

**What to Change:**
- ✅ Nothing! Frontend already calls this API
- ✅ Make sure endpoint returns `courses` or `data` array
- ✅ Include all fields: `id`, `title`, `description`, `duration`, `daysLeft`, `progress`, `status`, `image`

---

### 2. Get Course Details by ID

**Endpoint:** `GET /lms/api/v1/customers/courses/:courseId`

**Frontend Location:**
- `lib/api.js` → `getCourseByIdAPI(token, courseId)` function
- `app/dashboard/my-courses/[id]/page.jsx` → Called in `useEffect`

**Request Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters:**
- `:courseId` - Course ID (e.g., "1", "2", "3")

**Expected Response:**
```json
{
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

**Alternative Response Format (also supported):**
```json
{
  "data": {
    "id": 2,
    "title": "...",
    ...
  }
}
```

**Error Response:**
```json
{
  "error": "Course not found",
  "message": "Error message here"
}
```

**What to Change:**
- ✅ Nothing! Frontend already calls this API
- ✅ Make sure endpoint returns `course` or `data` object
- ✅ Include all fields: `id`, `title`, `description`, `duration`, `daysLeft`, `progress`, `status`
- ✅ Validate user enrollment before returning course data

---

### 3. Get Course Materials

**Endpoint:** `GET /lms/api/v1/customers/courses/:courseId/materials`

**Frontend Location:**
- `lib/api.js` → `getCourseMaterialsAPI(token, courseId)` function
- `app/dashboard/my-courses/[id]/page.jsx` → Called in `useEffect`

**Request Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters:**
- `:courseId` - Course ID (e.g., "1", "2", "3")

**Expected Response:**
```json
{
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
    },
    {
      "id": 4,
      "type": "video",
      "title": "PMP Exam Preparation",
      "description": "Video Content"
    }
  ],
  "message": "Materials retrieved successfully"
}
```

**Alternative Response Format (also supported):**
```json
{
  "data": [
    {
      "id": 1,
      "type": "pdf",
      "title": "...",
      ...
    }
  ]
}
```

**Field Requirements:**
- `id`: Material ID (number or string)
- `type`: Material type - **must be "pdf" or "video"** (case-insensitive)
- `title` or `name`: Material title
- `description`: Optional description

**Error Response:**
```json
{
  "error": "Failed to fetch materials",
  "message": "Error message here"
}
```

**What to Change:**
- ✅ Nothing! Frontend already calls this API
- ✅ Make sure endpoint returns `materials` or `data` array
- ✅ Material `type` must be "pdf" or "video" (lowercase recommended)
- ✅ Validate user enrollment before returning materials

---

### 4. Get PDF Access URL

**Endpoint:** `GET /lms/api/v1/customers/courses/:courseId/materials/pdf/:pdfId/access`

**Frontend Location:**
- `lib/api.js` → `getPDFAccessUrlAPI(token, courseId, pdfId)` function
- `app/dashboard/my-courses/[id]/materials/pdf/[pdfId]/page.jsx` → Called in `useEffect`

**Request Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**URL Parameters:**
- `:courseId` - Course ID (e.g., "1", "2", "3")
- `:pdfId` - PDF Material ID (e.g., "1", "3")

**Expected Response (S3 Signed URL):**
```json
{
  "pdf_url": "https://your-bucket.s3.amazonaws.com/pdfs/course-1-material-1.pdf?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Expires=1800&X-Amz-Signature=...",
  "expires_at": "2025-12-12T12:30:00Z",
  "title": "PMP Exam Content Outline",
  "description": "PMP Certification Training Brochure",
  "message": "PDF access granted"
}
```

**Expected Response (Direct URL):**
```json
{
  "pdf_url": "https://invensispayalpha.invensislearning.com/storage/brochures-2025/pmp-certification-training-brochure.pdf",
  "title": "PMP Exam Content Outline",
  "description": "PMP Certification Training Brochure",
  "message": "PDF access granted"
}
```

**Alternative Field Names (also supported):**
- `signed_url` or `url` instead of `pdf_url`

**Error Response:**
```json
{
  "error": "Failed to get PDF access",
  "message": "Error message here"
}
```

**Security Requirements:**
- ✅ Validate user enrollment in the course
- ✅ Validate PDF belongs to the course
- ✅ Generate signed URLs if using S3 (with expiration)
- ✅ Set appropriate expiration time (e.g., 30 minutes to 1 hour)

**What to Change:**
- ✅ Nothing! Frontend already calls this API
- ✅ Return `pdf_url`, `signed_url`, or `url` field with PDF URL
- ✅ Optionally return `expires_at` if using signed URLs
- ✅ Optionally return `title` and `description` for PDF info

---

## 📁 Frontend Code Locations

### API Functions (`lib/api.js`)

All API functions are already implemented. Here's where they are:

1. **`getCoursesAPI(token)`** - Line ~820
   - Calls: `GET /lms/api/v1/customers/courses`
   - Used by: Courses list page

2. **`getCourseByIdAPI(token, courseId)`** - Line ~870
   - Calls: `GET /lms/api/v1/customers/courses/:courseId`
   - Used by: Course detail page

3. **`getCourseMaterialsAPI(token, courseId)`** - Line ~920
   - Calls: `GET /lms/api/v1/customers/courses/:courseId/materials`
   - Used by: Course detail page

4. **`getPDFAccessUrlAPI(token, courseId, pdfId)`** - Line ~970
   - Calls: `GET /lms/api/v1/customers/courses/:courseId/materials/pdf/:pdfId/access`
   - Used by: PDF viewer page

**What to Change:**
- ✅ Nothing! All functions are ready
- ✅ API base URL is configurable via `.env.local`:
  ```env
  NEXT_PUBLIC_API_BASE_URL=http://10.80.7.222:3000
  ```

---

### Page Components

#### 1. Courses List Page (`app/dashboard/my-courses/page.jsx`)

**Current Behavior:**
- Shows fallback data immediately
- Calls API in background
- Updates with real data if API succeeds

**What Backend Needs to Do:**
- ✅ Implement `GET /lms/api/v1/customers/courses`
- ✅ Return courses array in response
- ✅ Include all required fields (id, title, description, etc.)

**No Frontend Changes Needed:** ✅

---

#### 2. Course Detail Page (`app/dashboard/my-courses/[id]/page.jsx`)

**Current Behavior:**
- Shows fallback data immediately
- Calls APIs in background (parallel):
  - `getCourseByIdAPI` - for course details
  - `getCourseMaterialsAPI` - for materials list
- Updates with real data if APIs succeed

**What Backend Needs to Do:**
- ✅ Implement `GET /lms/api/v1/customers/courses/:courseId`
- ✅ Implement `GET /lms/api/v1/customers/courses/:courseId/materials`
- ✅ Return course object and materials array

**No Frontend Changes Needed:** ✅

---

#### 3. PDF Viewer Page (`app/dashboard/my-courses/[id]/materials/pdf/[pdfId]/page.jsx`)

**Current Behavior:**
- Shows fallback PDF immediately
- Calls API in background
- Reloads PDF with real URL if API succeeds

**What Backend Needs to Do:**
- ✅ Implement `GET /lms/api/v1/customers/courses/:courseId/materials/pdf/:pdfId/access`
- ✅ Return PDF URL (signed or direct)
- ✅ Validate user access before returning URL

**No Frontend Changes Needed:** ✅

---

## 🔧 Configuration

### Environment Variables (`.env.local`)

```env
NEXT_PUBLIC_API_BASE_URL=http://10.80.5.82:3000
```

**What to Change:**
- ✅ Update `NEXT_PUBLIC_API_BASE_URL` when backend server changes
- ✅ Restart Next.js dev server after changing

**Location:** Project root `.env.local` file

---

## 📊 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│  Frontend (Already Implemented)                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  1. Courses List Page                                        │
│     ↓ Calls getCoursesAPI()                                 │
│     ↓ GET /lms/api/v1/customers/courses                     │
│                                                              │
│  2. Course Detail Page                                       │
│     ↓ Calls getCourseByIdAPI() + getCourseMaterialsAPI()    │
│     ↓ GET /lms/api/v1/customers/courses/:id                 │
│     ↓ GET /lms/api/v1/customers/courses/:id/materials       │
│                                                              │
│  3. PDF Viewer Page                                          │
│     ↓ Calls getPDFAccessUrlAPI()                            │
│     ↓ GET /lms/api/v1/customers/courses/:id/materials/      │
│       pdf/:pdfId/access                                      │
│                                                              │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  Backend APIs (Need to Implement)                           │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ✅ GET /lms/api/v1/customers/courses                       │
│     - Validate token                                         │
│     - Get user's enrolled courses                            │
│     - Return courses array                                   │
│                                                              │
│  ✅ GET /lms/api/v1/customers/courses/:courseId             │
│     - Validate token                                         │
│     - Validate user enrollment                               │
│     - Get course details                                     │
│     - Return course object                                   │
│                                                              │
│  ✅ GET /lms/api/v1/customers/courses/:courseId/materials   │
│     - Validate token                                         │
│     - Validate user enrollment                               │
│     - Get course materials                                   │
│     - Return materials array                                 │
│                                                              │
│  ✅ GET /lms/api/v1/customers/courses/:courseId/materials/  │
│     pdf/:pdfId/access                                        │
│     - Validate token                                         │
│     - Validate user enrollment                               │
│     - Validate PDF belongs to course                         │
│     - Generate signed URL (S3) or return direct URL          │
│     - Return PDF URL                                         │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ Integration Checklist

### Backend Developer Checklist

- [ ] **Implement `GET /lms/api/v1/customers/courses`**
  - [ ] Validate JWT token
  - [ ] Get user ID from token
  - [ ] Query user's enrolled courses
  - [ ] Return courses array with required fields

- [ ] **Implement `GET /lms/api/v1/customers/courses/:courseId`**
  - [ ] Validate JWT token
  - [ ] Validate user enrollment
  - [ ] Get course details
  - [ ] Return course object with required fields

- [ ] **Implement `GET /lms/api/v1/customers/courses/:courseId/materials`**
  - [ ] Validate JWT token
  - [ ] Validate user enrollment
  - [ ] Get course materials
  - [ ] Return materials array with `type` ("pdf" or "video")

- [ ] **Implement `GET /lms/api/v1/customers/courses/:courseId/materials/pdf/:pdfId/access`**
  - [ ] Validate JWT token
  - [ ] Validate user enrollment
  - [ ] Validate PDF belongs to course
  - [ ] Generate signed URL (if S3) or return direct URL
  - [ ] Return PDF URL in `pdf_url` field

- [ ] **Test all endpoints with Postman/cURL**
  - [ ] Test with valid token
  - [ ] Test with invalid token (should return 401)
  - [ ] Test with non-enrolled user (should return 403)
  - [ ] Verify response format matches expected JSON

### Frontend Developer Checklist

- [x] ✅ API functions implemented in `lib/api.js`
- [x] ✅ Pages integrated with API calls
- [x] ✅ Fallback data implemented for demo
- [x] ✅ Error handling implemented
- [x] ✅ Loading states implemented
- [ ] **Update `.env.local` with correct API URL** (when backend is ready)
  ```env
  NEXT_PUBLIC_API_BASE_URL=http://your-backend-url:port
  ```

---

## 🧪 Testing Endpoints

### Test 1: Get Courses

```bash
curl -X GET http://10.80.7.222:3000/lms/api/v1/customers/courses \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json"
```

**Expected:** JSON with `courses` array

---

### Test 2: Get Course Details

```bash
curl -X GET http://10.80.7.222:3000/lms/api/v1/customers/courses/2 \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json"
```

**Expected:** JSON with `course` object

---

### Test 3: Get Course Materials

```bash
curl -X GET http://10.80.7.222:3000/lms/api/v1/customers/courses/2/materials \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json"
```

**Expected:** JSON with `materials` array

---

### Test 4: Get PDF Access URL

```bash
curl -X GET http://10.80.7.222:3000/lms/api/v1/customers/courses/2/materials/pdf/1/access \
  -H "Authorization: Bearer <your_token>" \
  -H "Content-Type: application/json"
```

**Expected:** JSON with `pdf_url` field

---

## 🔒 Security Considerations

### All Endpoints Must:

1. **Validate JWT Token**
   - Extract token from `Authorization: Bearer <token>` header
   - Verify token signature and expiration
   - Extract user ID from token payload

2. **Validate User Enrollment**
   - Check if user is enrolled in the course
   - Return 403 if user is not enrolled

3. **Validate Resource Ownership**
   - For materials: Ensure material belongs to the course
   - For PDFs: Ensure PDF belongs to the course and user has access

4. **Generate Secure URLs (for S3)**
   - Use signed URLs with expiration
   - Set appropriate expiration time (30 min - 1 hour)
   - Include security parameters in signed URL

---

## 📝 Response Format Standards

### Success Response Format

```json
{
  "data": {...} or [...],
  "message": "Success message",
  // OR
  "course": {...},
  "courses": [...],
  "materials": [...],
  "pdf_url": "...",
  "message": "Success message"
}
```

### Error Response Format

```json
{
  "error": "Error message",
  "message": "Detailed error message"
}
```

**HTTP Status Codes:**
- `200` - Success
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (not enrolled, no access)
- `404` - Not found (course/material doesn't exist)
- `500` - Server error

---

## 🎯 Summary

### What's Already Done (Frontend):

✅ All API functions implemented  
✅ All pages integrated with API calls  
✅ Fallback data for demo purposes  
✅ Error handling and loading states  
✅ Environment variable configuration  

### What Needs to Be Done (Backend):

✅ Implement 4 API endpoints:
1. `GET /lms/api/v1/customers/courses`
2. `GET /lms/api/v1/customers/courses/:courseId`
3. `GET /lms/api/v1/customers/courses/:courseId/materials`
4. `GET /lms/api/v1/customers/courses/:courseId/materials/pdf/:pdfId/access`

✅ Return data in expected JSON format  
✅ Implement authentication and authorization  
✅ Generate signed URLs for PDFs (if using S3)  

### What to Change (Frontend):

✅ **Nothing!** Just update `.env.local` with backend URL when ready:

```env
NEXT_PUBLIC_API_BASE_URL=http://your-backend-url:port
```

---

**That's it!** The frontend is 100% ready. Once backend implements these 4 endpoints with the expected response format, everything will work automatically! 🚀

