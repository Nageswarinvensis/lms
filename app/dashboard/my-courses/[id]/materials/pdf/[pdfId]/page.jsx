'use client'

import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, FileText, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function PDFViewerPage() {
  const params = useParams()
  const router = useRouter()
  const courseId = params.id
  const pdfId = params.pdfId

  // Sample PDF data - in real app, fetch from API
  const pdfMaterials = {
    '1': {
      title: 'PMP Exam Content Outline',
      description: 'Official PMI PMP exam content outline and study guide',
      pdfUrl: 'https://www.pmi.org/-/media/pmi/documents/public/pdf/standards/pmp-exam-content-outline.pdf'
    },
    '3': {
      title: 'PMP Study Guide',
      description: 'Comprehensive PMP certification study materials and best practices',
      pdfUrl: 'https://www.pmi.org/-/media/pmi/documents/public/pdf/standards/pmp-exam-content-outline.pdf'
    }
  }

  const pdf = pdfMaterials[pdfId] || pdfMaterials['1']

  return (
    <div className="container mx-auto px-6 py-5">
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-red-500 p-3 rounded-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{pdf.title}</h1>
              <p className="text-sm text-gray-600">{pdf.description}</p>
            </div>
          </div>
          <Button
            disabled
            className="bg-gray-400 text-white cursor-not-allowed opacity-60"
          >
            <Download className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* PDF Viewer */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 p-4 sm:p-6">
        <div className="w-full" style={{ height: '80vh', minHeight: '600px' }}>
          <iframe
            src={`https://docs.google.com/gview?url=${encodeURIComponent(pdf.pdfUrl)}&embedded=true`}
            className="w-full h-full border-0 rounded-lg"
            title={pdf.title}
          />
        </div>
      </div>
    </div>
  )
}

