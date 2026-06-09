'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Reservation {
  id: string
  week_id: string
  guest_name: string
  guest_email: string
  guest_phone: string
  num_guests: number
  special_requests: string
  status: string
  total_price: number
  payment_status: string
  admin_notes: string
  start_date: string
  end_date: string
  week_number: number
  year: number
}

export default function AdminReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)


  useEffect(() => {
    fetchReservations()
  }, [filter])

  async function fetchReservations() {
    setLoading(true)
    try {
      const url = filter === 'all' ? '/api/reservations' : `/api/reservations?status=${filter}`
      const res = await fetch(url)
      const data = await res.json()
      setReservations(data.reservations || [])
    } catch (error) {
      console.error('Failed to fetch reservations:', error)
    } finally {
      setLoading(false)
    }
  }

  async function updateReservation(id: string, status: string, notes?: string) {
    try {
      await fetch('/api/reservations', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, admin_notes: notes }),
      })
      fetchReservations()
    } catch (error) {
      console.error('Failed to update reservation:', error)
    }
  }

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800',
    approved: 'bg-emerald-100 text-emerald-800',
    rejected: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-ocean text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-display">Reservations</h1>
            <p className="text-ocean-pale mt-1">Manage rental requests</p>
          </div>
          <Link href="/admin" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['all', 'pending', 'approved', 'rejected'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === f
                  ? 'bg-ocean-mid text-white'
                  : 'bg-white text-driftwood border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-ocean-mid border-t-transparent rounded-full mx-auto mb-4" />
          </div>
        ) : reservations.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <span className="text-4xl block mb-3">📋</span>
            <p className="text-driftwood">No reservations found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reservations.map((res) => (
              <div key={res.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-bold text-ocean-deep text-lg">{res.guest_name}</h3>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${statusColors[res.status] || ''}`}>
                        {res.status}
                      </span>
                    </div>
                    <div className="text-sm text-driftwood space-y-1">
                      <p>📧 {res.guest_email} {res.guest_phone && `· 📞 ${res.guest_phone}`}</p>
                      <p>📅 Week {res.week_number} ({new Date(res.start_date).toLocaleDateString()} - {new Date(res.end_date).toLocaleDateString()})</p>
                      <p>👥 {res.num_guests} guests · 💰 ${res.total_price?.toLocaleString()}</p>
                      {res.special_requests && <p className="italic">&ldquo;{res.special_requests}&rdquo;</p>}
                      {res.admin_notes && <p className="text-ocean-mid">📝 Admin notes: {res.admin_notes}</p>}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {res.status === 'pending' && (
                      <>
                        <button
                          onClick={() => updateReservation(res.id, 'approved')}
                          className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                        >
                          ✅ Approve
                        </button>
                        <button
                          onClick={() => {
                            const notes = prompt('Reason for rejection (optional):')
                            updateReservation(res.id, 'rejected', notes || undefined)
                          }}
                          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                        >
                          ❌ Reject
                        </button>
                      </>
                    )}
                    {res.status === 'approved' && (
                      <button
                        onClick={() => {
                          const notes = prompt('Add/update admin notes:', res.admin_notes || '')
                          if (notes !== null) updateReservation(res.id, res.status, notes)
                        }}
                        className="bg-ocean-mid hover:bg-ocean-deep text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                      >
                        📝 Notes
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
