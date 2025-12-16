'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, FileText, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'

// Fallback PDF data
const fallbackPDFInfo = {
  '1': {
    title: 'PMP Exam Content Outline',
    description: 'PMP Certification Training Brochure - Comprehensive guide and study materials',
    url: 'https://invensispayalpha.invensislearning.com/storage/brochures-2025/pmp-certification-training-brochure.pdf'
  },
  '3': {
    title: 'PMP Study Guide',
    description: 'PMP Certification Training Brochure - Comprehensive guide and study materials',
    url: 'https://invensispayalpha.invensislearning.com/storage/brochures-2025/pmp-certification-training-brochure.pdf'
  }
}

export default function PDFViewerPage() {
  const params = useParams()
  const courseId = params.id
  const pdfId = params.pdfId
  const { isAuthenticated } = useAuth()
  
  const canvasRef = useRef(null)
  const [pdfDoc, setPdfDoc] = useState(null)
  const [pageNum, setPageNum] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true) // Start loading for PDF.js
  const [error, setError] = useState(null)
  // Initialize with fallback PDF info immediately
  const [pdfInfo, setPdfInfo] = useState(fallbackPDFInfo[pdfId] || fallbackPDFInfo['1'])
  const [scale, setScale] = useState(1.5)

  useEffect(() => {
    // Load PDF.js from CDN and render fallback PDF immediately
    const script = document.createElement('script')
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js'
    script.async = true
    script.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
      // Load fallback PDF immediately
      loadPDF(fallbackPDFInfo[pdfId]?.url || fallbackPDFInfo['1'].url)
      // Then try API in background
      tryAPILoad()
    }
    script.onerror = () => {
      setError('Failed to load PDF viewer library')
      setLoading(false)
    }
    document.body.appendChild(script)

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script)
      }
    }
  }, [])

  const tryAPILoad = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token || !isAuthenticated) {
        return // Keep fallback PDF
      }

      // Try to get PDF URL from backend API
      const { getPDFAccessUrlAPI } = await import('@/lib/api')
      const result = await getPDFAccessUrlAPI(token, courseId, pdfId)

      if (result.success && result.pdfUrl) {
        console.log('API returned PDF URL, updating with real PDF')
        setPdfInfo({
          title: result.title || pdfInfo.title,
          description: result.description || pdfInfo.description,
        })
        // Reload PDF with real URL
        await renderPDF(result.pdfUrl)
      } else {
        console.log('PDF API not ready, using fallback PDF URL')
      }
    } catch (err) {
      console.log('PDF API not available, using fallback PDF URL:', err.message)
    }
  }

  const loadPDF = async (pdfUrl) => {
    try {
      setLoading(true)
      await renderPDF(pdfUrl)
    } catch (err) {
      console.error('Error loading PDF:', err)
      setError('Failed to load PDF')
      setLoading(false)
    }
  }

  const renderPDF = async (pdfUrl) => {
    try {
      if (!window.pdfjsLib) {
        setError('PDF library not loaded')
        setLoading(false)
        return
      }

      const loadingTask = window.pdfjsLib.getDocument({
        url: pdfUrl,
        withCredentials: false,
      })
      const pdf = await loadingTask.promise

      setPdfDoc(pdf)
      setTotalPages(pdf.numPages)

      // Render first page
      await renderPage(pdf, 1, scale)
      setLoading(false)
      setError(null) // Clear any previous errors
    } catch (err) {
      console.error('Error rendering PDF:', err)
      // Don't set error if we're using fallback - just log it
      setLoading(false)
    }
  }

  const renderPage = async (pdf, pageNumber, currentScale) => {
    try {
      const page = await pdf.getPage(pageNumber)
      const viewport = page.getViewport({ scale: currentScale })
      const canvas = canvasRef.current

      if (!canvas) return

      const context = canvas.getContext('2d')
      canvas.height = viewport.height
      canvas.width = viewport.width

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      }

      await page.render(renderContext).promise
    } catch (err) {
      console.error('Error rendering page:', err)
    }
  }

  const goToPrevPage = async () => {
    if (pageNum > 1 && pdfDoc) {
      const newPage = pageNum - 1
      setPageNum(newPage)
      await renderPage(pdfDoc, newPage, scale)
    }
  }

  const goToNextPage = async () => {
    if (pageNum < totalPages && pdfDoc) {
      const newPage = pageNum + 1
      setPageNum(newPage)
      await renderPage(pdfDoc, newPage, scale)
    }
  }

  const handleZoomIn = async () => {
    const newScale = scale + 0.25
    setScale(newScale)
    if (pdfDoc) {
      await renderPage(pdfDoc, pageNum, newScale)
    }
  }

  const handleZoomOut = async () => {
    if (scale > 0.5) {
      const newScale = scale - 0.25
      setScale(newScale)
      if (pdfDoc) {
        await renderPage(pdfDoc, pageNum, newScale)
      }
    }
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
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">
              {pdfInfo?.title || 'PDF Document'}
            </h1>
            {pdfInfo?.description && (
              <p className="text-sm text-gray-600">{pdfInfo.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* PDF Viewer Container - 90% viewport */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 sm:p-6">
        {/* Navigation Controls */}
        {!loading && !error && totalPages > 0 && (
          <div className="mb-4 flex items-center justify-between bg-gray-50 rounded-lg p-3">
            <button
              onClick={goToPrevPage}
              disabled={pageNum <= 1}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
              Previous
            </button>

            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">
                Page {pageNum} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleZoomOut}
                  disabled={scale <= 0.5}
                  className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Zoom Out"
                >
                  −
                </button>
                <span className="text-sm text-gray-600 min-w-[60px] text-center">
                  {Math.round(scale * 100)}%
                </span>
                <button
                  onClick={handleZoomIn}
                  className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded"
                  title="Zoom In"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={goToNextPage}
              disabled={pageNum >= totalPages}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center" style={{ height: '90vh' }}>
            <div className="text-gray-600">Loading PDF...</div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="flex items-center justify-center" style={{ height: '90vh' }}>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* PDF Canvas - 90% viewport height */}
        {!loading && !error && (
          <div className="flex justify-center overflow-auto" style={{ maxHeight: '90vh' }}>
            <canvas
              ref={canvasRef}
              className="border border-gray-300 rounded-lg shadow-sm"
              style={{
                maxWidth: '100%',
                height: 'auto',
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
