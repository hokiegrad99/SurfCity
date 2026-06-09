'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Stats {
  totalWeeks: number
  availableWeeks: number
  pendingReservations: number
  approvedReservations: number
  totalRevenue: number
  unreadMessages: number
  unreadNotifications: number
}

function getAuthHeaders(): HeadersInit {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('admin_token')
    if (!token) {
      router.push('/admin/login')
      return
    }

    const headers = getAuthHeaders()
    Promise.all([
      fetch('/api/admin/stats', { headers }).then(r => {
        if (r.status === 401) throw new Error('Unauthorized')
        return r.json()
      }),
      fetch('/api/notifications?unreadOnly=true', { headers }).then(r => r.json()),
    ]).then(([statsData, notifData]) => {
      setStats(statsData)
      setNotifications(notifData.notifications || [])
    }).catch(() => {
      localStorage.removeItem('admin_token')
      setAuthError(true)
      router.push('/admin/login')
    }).finally(() => setLoading(false))
  }, [router])

  const markAllRead = async () => {
    await fetch('/api/notifications', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    })
    setNotifications([])
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-ocean-mid border-t-transparent rounded-full" />
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-ocean text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold font-display">Admin Dashboard</h1>
          <p className="text-ocean-pale mt-1">Manage Surf City House</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon="⏳"
            label="Pending Requests"
            value={stats?.pendingReservations || 0}
            color="amber"
            href="/admin/reservations?status=pending"
          />
          <StatCard
            icon="🏠"
            label="Approved Rentals"
            value={stats?.approvedReservations || 0}
            color="emerald"
            href="/admin/reservations"
          />
          <StatCard
            icon="💬"
            label="Unread Messages"
            value={stats?.unreadMessages || 0}
            color="blue"
            href="/admin/messages"
          />
          <StatCard
            icon="💰"
            label="Total Revenue"
            value={`$${(stats?.totalRevenue || 0).toLocaleString()}`}
            color="purple"
            href="/admin/reservations"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <AdminActionCard
            icon="📅"
            title="Manage Calendar"
            description="Block weeks for family use, view availability"
            href="/admin/calendar"
          />
          <AdminActionCard
            icon="📋"
            title="Reservations"
            description="Approve, reject, or edit rental requests"
            href="/admin/reservations"
          />
          <AdminActionCard
            icon="✏️"
            title="Edit Content"
            description="Update property details, description, amenities"
            href="/admin/content"
          />
          <AdminActionCard
            icon="🏠"
            title="Edit Home Page"
            description="Update hero, features, testimonial content"
            href="/admin/home"
          />
          <AdminActionCard
            icon="📞"
            title="Edit Contact Page"
            description="Update contact info, form settings"
            href="/admin/contact"
          />
          <AdminActionCard
            icon="📷"
            title="Upload Photos"
            description="Add or remove property photos"
            href="/admin/photos"
          />
          <AdminActionCard
            icon="💬"
            title="Messages"
            description="Answer guest questions"
            href="/admin/messages"
          />
        </div>

        {/* Notifications */}
        {notifications.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-ocean-deep">Recent Notifications</h2>
              <button
                onClick={markAllRead}
                className="text-sm text-ocean-mid hover:text-ocean-deep font-medium"
              >
                Mark all as read
              </button>
            </div>
            <div className="space-y-3">
              {notifications.map((notif) => (
                <div key={notif.id} className="flex items-start space-x-3 p-3 bg-ocean-pale/20 rounded-lg">
                  <span className="text-lg mt-0.5">
                    {notif.type === 'reservation_request' ? '📩' :
                     notif.type === 'new_message' ? '💬' :
                     notif.type === 'reservation_approved' ? '✅' : '📋'}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium text-sm text-gray-800">{notif.title}</p>
                    <p className="text-xs text-driftwood mt-0.5">{notif.message}</p>
                  </div>
                  <span className="text-xs text-driftwood whitespace-nowrap">
                    {new Date(notif.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Square Integration Status */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-ocean-deep mb-3">Payment Integration</h2>
          <div className="flex items-center space-x-3">
            <div className="w-3 h-3 rounded-full bg-amber-400" />
            <span className="text-sm text-driftwood">
              Square integration is in placeholder mode. Configure Square API keys to enable online payments.
            </span>
          </div>
          <p className="text-xs text-driftwood mt-2">
            Required env vars: <code className="bg-gray-100 px-1.5 py-0.5 rounded">SQUARE_ACCESS_TOKEN</code>, <code className="bg-gray-100 px-1.5 py-0.5 rounded">SQUARE_LOCATION_ID</code>
          </p>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, color, href }: {
  icon: string; label: string; value: string | number; color: string; href: string
}) {
  const colors: Record<string, string> = {
    amber: 'bg-amber-50 border-amber-200',
    emerald: 'bg-emerald-50 border-emerald-200',
    blue: 'bg-blue-50 border-blue-200',
    purple: 'bg-purple-50 border-purple-200',
  }
  return (
    <Link href={href} className={`rounded-xl border p-5 ${colors[color] || colors.blue} hover:shadow-md transition-shadow`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="text-2xl font-bold text-gray-800">{value}</div>
      <div className="text-sm text-driftwood mt-1">{label}</div>
    </Link>
  )
}

function AdminActionCard({ icon, title, description, href }: {
  icon: string; title: string; description: string; href: string
}) {
  return (
    <Link href={href} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md hover:border-ocean-pale transition-all group">
      <span className="text-3xl block mb-3">{icon}</span>
      <h3 className="font-bold text-ocean-deep group-hover:text-ocean-mid transition-colors">{title}</h3>
      <p className="text-sm text-driftwood mt-1">{description}</p>
    </Link>
  )
}
