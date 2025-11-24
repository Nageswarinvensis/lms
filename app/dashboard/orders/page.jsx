'use client'

import { CheckCircle2, Calendar } from 'lucide-react'
import Link from 'next/link'

export default function OrdersPage() {
  const orders = [
    {
      id: 'ORD-2025-4846',
      date: '09/11/2025',
      status: 'completed',
      statusDetail: 'confirmed',
      total: 1099.00,
      discount: 0
    },
    {
      id: 'ORD-2025-1079',
      date: '25/10/2025',
      status: 'completed',
      statusDetail: 'confirmed',
      total: 2198.00,
      discount: 200.00
    }
  ]

  return (
    <div className="container mx-auto px-6 py-5">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Orders & Payments</h1>
        <p className="text-sm sm:text-base text-gray-600">Track your purchases and payment history</p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 hover:shadow-md transition-shadow">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">{order.id}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>{order.date}</span>
                    </div>
                  </div>
                  <span className="bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full">
                    {order.status} - {order.statusDetail}
                  </span>
                </div>
              </div>
              <div className="text-left sm:text-right w-full sm:w-auto">
                <div className="text-xl sm:text-2xl font-bold text-gray-900">${order.total.toFixed(2)}</div>
                {order.discount > 0 && (
                  <div className="text-xs sm:text-sm text-gray-600 mt-1">Discount: ${order.discount.toFixed(2)}</div>
                )}
                <Link href={`/dashboard/orders/${order.id}`} className="text-blue-600 hover:text-blue-700 text-xs sm:text-sm mt-2 inline-block">
                  View Details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

