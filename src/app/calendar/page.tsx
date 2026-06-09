'use client'

import { useState, useEffect } from 'react'
import { format, parseISO } from 'date-fns'
import Link from 'next/link'

interface WeekData {
  id: string
  year: number
  week_number: number
  start_date: string
  end_date: string
  price: number
  status: string
  blocked_reason?: string
}

export default function CalendarPage() {
  const [weeks, setWeeks] = useState<WeekData[]>([])
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [selectedWeek, setSelectedWeek] = useState<WeekData | null>(null)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchWeeks()
  }, [selectedYear])

  async function fetchWeeks() {
    setLoading(true)
    try {
      const res = await fetch(`/api/weeks?year=${selectedYear}`)
      const data = await res.json()
      setWeeks(data.weeks || [])
    } catch (error) {
      console.error('Failed to fetch weeks:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-emerald-100 border-emerald-300 text-emerald-800 hover:bg-emerald-200 cursor-pointer'
      case 'pending':
        return 'bg-amber-100 border-amber-300 text-amber-800'
      case 'reserved':
        return 'bg-red-100 border-red-300 text-red-800'
      case 'blocked':
        return 'bg-gray-100 border-gray-300 text-gray-500'
      default:
        return 'bg-gray-50 border-gray-200 text-gray-400'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available': return 'Available'
      case 'pending': return 'Pending Approval'
      case 'reserved': return 'Rented'
      case 'blocked': return 'Blocked'
      default: return status
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return '✅'
      case 'pending': return '⏳'
      case 'reserved': return '🏠'
      case 'blocked': return '🚫'
      default: return '❓'
    }
  }

  // Group weeks by month
  const weeksByMonth: { [key: string]: WeekData[] } = {}
  weeks.forEach((week) => {
    const month = format(parseISO(week.start_date), 'MMMM')
    if (!weeksByMonth[month]) weeksByMonth[month] = []
    weeksByMonth[month].push(week)
  })

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-ocean text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold font-display mb-2">
            Availability & Pricing
          </h1>
          <p className="text-ocean-pale">
            Browse available weeks and request your stay at Surf City House
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Year Selector */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSelectedYear(y => y - 1)}
              className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-driftwood" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h2 className="text-2xl font-bold text-ocean-deep">{selectedYear}</h2>
            <button
              onClick={() => setSelectedYear(y => y + 1)}
              className="p-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <svg className="w-5 h-5 text-driftwood" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Legend */}
          <div className="hidden md:flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1.5">
              <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
              <span className="text-driftwood">Available</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <div className="w-3 h-3 rounded-full bg-amber-500"></div>
              <span className="text-driftwood">Pending</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400"></div>
              <span className="text-driftwood">Rented</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <div className="w-3 h-3 rounded-full bg-gray-400"></div>
              <span className="text-driftwood">Blocked</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-ocean-mid border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-driftwood">Loading availability...</p>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(weeksByMonth).map(([month, monthWeeks]) => (
              <div key={month}>
                <h3 className="text-lg font-bold text-ocean-deep mb-3 flex items-center">
                  <span className="bg-ocean-mid text-white w-8 h-8 rounded-lg flex items-center justify-center text-sm mr-3">
                    {month.substring(0, 3)}
                  </span>
                  {month}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                  {monthWeeks.map((week) => (
                    <div
                      key={week.id}
                      className={`rounded-xl border-2 p-4 transition-all duration-200 week-cell ${getStatusColor(week.status)}`}
                      onClick={() => {
                        if (week.status === 'available') {
                          setSelectedWeek(week)
                          setShowBookingModal(true)
                        }
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-wide">
                          Week {week.week_number}
                        </span>
                        <span className="text-lg">{getStatusIcon(week.status)}</span>
                      </div>
                      <div className="text-sm font-medium mb-2">
                        {format(parseISO(week.start_date), 'EEE, MMM d')} – {format(parseISO(week.end_date), 'EEE, MMM d')}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold">
                          ${week.price ? week.price.toLocaleString() : '—'}
                        </span>
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-white/50">
                          {getStatusLabel(week.status)}
                        </span>
                      </div>
                      {week.blocked_reason && (
                        <p className="text-xs mt-2 opacity-75 italic">{week.blocked_reason}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pricing Info */}
        <div className="mt-12 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-ocean-deep mb-3">Pricing Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-100">
              <span className="font-bold text-emerald-800 block">Peak Season</span>
              <span className="text-emerald-600">June – August</span>
              <span className="block text-2xl font-bold text-emerald-700 mt-1">$1,500/week</span>
            </div>
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
              <span className="font-bold text-blue-800 block">Spring/Fall Season</span>
              <span className="text-blue-600">May &amp; September</span>
              <span className="block text-2xl font-bold text-blue-700 mt-1">$1,200/week</span>
            </div>
          </div>
          <p className="text-xs text-driftwood mt-4">
            * Custom pricing may apply. Contact us for special rates. All bookings require admin approval. 
            Payments are processed securely through Square.
          </p>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && selectedWeek && (
        <BookingModal
          week={selectedWeek}
          onClose={() => {
            setShowBookingModal(false)
            setSelectedWeek(null)
          }}
          onSubmitted={() => {
            setShowBookingModal(false)
            setSelectedWeek(null)
            fetchWeeks()
          }}
        />
      )}
    </div>
  )
}

function BookingModal({ week, onClose, onSubmitted }: { week: WeekData; onClose: () => void; onSubmitted: () => void }) {
  const [formData, setFormData] = useState({
    guest_name: '',
    guest_email: '',
    guest_phone: '',
    num_guests: '',
    special_requests: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          week_id: week.id,
          ...formData,
          num_guests: parseInt(formData.num_guests),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to submit request')
      }

      setSuccess(true)
      setTimeout(() => onSubmitted(), 3000)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
        <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center" onClick={e => e.stopPropagation()}>
          <div className="text-5xl mb-4">✅</div>
          <h3 className="text-2xl font-bold text-ocean-deep mb-2">Request Submitted!</h3>
          <p className="text-driftwood">
            Your rental request for Week {week.week_number} has been submitted. 
            You&apos;ll receive an email confirmation and we&apos;ll notify you once your request is approved.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-ocean-deep">Request to Book</h3>
              <p className="text-sm text-driftwood">
                Week {week.week_number} &middot; {format(parseISO(week.start_date), 'EEE, MMM d')} – {format(parseISO(week.end_date), 'EEE, MMM d, yyyy')}
              </p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="mt-3 bg-ocean-pale/30 rounded-lg p-3 flex items-center justify-between">
            <span className="text-sm text-driftwood">Total Price</span>
            <span className="text-xl font-bold text-ocean-deep">${week.price?.toLocaleString()}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={formData.guest_name}
              onChange={e => setFormData({ ...formData, guest_name: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors"
              placeholder="John Smith"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
            <input
              type="email"
              required
              value={formData.guest_email}
              onChange={e => setFormData({ ...formData, guest_email: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors"
              placeholder="john@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input
              type="tel"
              value={formData.guest_phone}
              onChange={e => setFormData({ ...formData, guest_phone: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors"
              placeholder="(555) 123-4567"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Number of Guests *</label>
            <select
              required
              value={formData.num_guests}
              onChange={e => setFormData({ ...formData, num_guests: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors"
            >
              <option value="">Select...</option>
              {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => (
                <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests</label>
            <textarea
              value={formData.special_requests}
              onChange={e => setFormData({ ...formData, special_requests: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors resize-none"
              placeholder="Any special requests or questions..."
            />
          </div>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl font-medium text-driftwood hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-4 py-3 bg-sunset-orange hover:bg-orange-500 text-white rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
