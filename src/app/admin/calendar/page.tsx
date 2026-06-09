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
  blocked_reason: string | null
}

export default function AdminCalendar() {
  const [weeks, setWeeks] = useState<WeekData[]>([])
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(true)
  const [selectedWeeks, setSelectedWeeks] = useState<string[]>([])
  const [editingPrice, setEditingPrice] = useState<string | null>(null)
  const [priceValue, setPriceValue] = useState('')
  const [batchPriceMode, setBatchPriceMode] = useState(false)
  const [batchPrice, setBatchPrice] = useState('')

  useEffect(() => { fetchWeeks() }, [selectedYear])

  async function fetchWeeks() {
    setLoading(true)
    try {
      const res = await fetch(`/api/weeks?year=${selectedYear}`)
      const data = await res.json()
      setWeeks(data.weeks || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  async function updatePrice(weekId: string, price: number) {
    try {
      await fetch('/api/admin/weeks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ week_id: weekId, price }),
      })
      fetchWeeks()
      setEditingPrice(null)
      setPriceValue('')
    } catch (e) { console.error(e) }
  }

  async function batchUpdatePrice() {
    if (selectedWeeks.length === 0 || !batchPrice) return
    const price = parseInt(batchPrice)
    if (isNaN(price) || price < 0) { alert('Please enter a valid price'); return }
    try {
      await fetch('/api/admin/weeks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ week_ids: selectedWeeks, price }),
      })
      setSelectedWeeks([])
      setBatchPriceMode(false)
      setBatchPrice('')
      fetchWeeks()
    } catch (e) { console.error(e) }
  }

  async function toggleBlock(weekId: string, currentlyBlocked: boolean) {
    try {
      if (currentlyBlocked) {
        await fetch('/api/admin/weeks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ week_id: weekId, block: false }),
        })
      } else {
        const reason = prompt('Reason for blocking (e.g., "Family vacation"):')
        if (reason === null) return
        await fetch('/api/admin/weeks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ week_id: weekId, block: true, reason: reason || 'Family use' }),
        })
      }
      fetchWeeks()
    } catch (e) { console.error(e) }
  }

  async function batchBlock() {
    if (selectedWeeks.length === 0) return
    const reason = prompt('Reason for blocking:')
    if (reason === null) return
    try {
      await fetch('/api/admin/weeks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ week_ids: selectedWeeks, block: true, reason: reason || 'Family use' }),
      })
      setSelectedWeeks([])
      fetchWeeks()
    } catch (e) { console.error(e) }
  }

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'available': return 'bg-emerald-50 border-emerald-200 hover:border-emerald-400'
      case 'pending': return 'bg-amber-50 border-amber-200'
      case 'reserved': return 'bg-red-50 border-red-200'
      case 'blocked': return 'bg-gray-100 border-gray-300'
      default: return 'bg-gray-50 border-gray-200'
    }
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-ocean text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-display">Manage Calendar</h1>
            <p className="text-ocean-pale mt-1">Block weeks &amp; set pricing (May–September)</p>
          </div>
          <Link href="/admin" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center space-x-4">
            <button onClick={() => setSelectedYear(y => y - 1)} className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <span className="text-2xl font-bold text-ocean-deep">{selectedYear}</span>
            <button onClick={() => setSelectedYear(y => y + 1)} className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <div className="flex items-center gap-2">
            {selectedWeeks.length > 0 && (
              <>
                <button onClick={() => setBatchPriceMode(!batchPriceMode)} className="bg-ocean-mid hover:bg-ocean-deep text-white px-4 py-2 rounded-lg font-bold text-sm transition-colors">
                  💰 Set Price for {selectedWeeks.length} Weeks
                </button>
                <button onClick={batchBlock} className="bg-sunset-orange hover:bg-orange-500 text-white px-4 py-2 rounded-lg font-bold text-sm transition-colors">
                  🚫 Block {selectedWeeks.length} Weeks
                </button>
                <button onClick={() => { setSelectedWeeks([]); setBatchPriceMode(false); setBatchPrice('') }} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-2 rounded-lg text-sm transition-colors">
                  Clear
                </button>
              </>
            )}
          </div>
        </div>

        {/* Batch Price Form */}
        {batchPriceMode && (
          <div className="bg-white rounded-xl border border-ocean-light p-4 mb-6 flex items-center gap-4">
            <span className="text-sm font-medium text-driftwood">Set price for {selectedWeeks.length} selected weeks:</span>
            <div className="flex items-center gap-2">
              <span className="text-sm text-driftwood">$</span>
              <input
                type="number"
                value={batchPrice}
                onChange={e => setBatchPrice(e.target.value)}
                className="w-28 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-ocean-light"
                placeholder="e.g. 4500"
                min="0"
              />
            </div>
            <button onClick={batchUpdatePrice} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold transition-colors">
              Apply Price
            </button>
            <button onClick={() => { setBatchPriceMode(false); setBatchPrice('') }} className="text-sm text-driftwood hover:text-gray-800">
              Cancel
            </button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-ocean-mid border-t-transparent rounded-full mx-auto" />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {weeks.map((week) => (
              <div
                key={week.id}
                className={`rounded-xl border-2 p-4 transition-all ${getStatusStyle(week.status)}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold uppercase text-driftwood">Wk {week.week_number}</span>
                  {week.status === 'available' && (
                    <input
                      type="checkbox"
                      checked={selectedWeeks.includes(week.id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedWeeks([...selectedWeeks, week.id])
                        else setSelectedWeeks(selectedWeeks.filter(id => id !== week.id))
                      }}
                      className="w-4 h-4 text-ocean-mid rounded"
                    />
                  )}
                </div>
                <div className="text-sm font-medium text-gray-700">
                  {format(parseISO(week.start_date), 'EEE, MMM d')} – {format(parseISO(week.end_date), 'EEE, MMM d')}
                </div>

                {/* Price - editable */}
                <div className="mt-2">
                  {editingPrice === week.id ? (
                    <div className="flex items-center gap-1">
                      <span className="text-xs text-driftwood">$</span>
                      <input
                        type="number"
                        value={priceValue}
                        onChange={e => setPriceValue(e.target.value)}
                        className="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-ocean-light"
                        autoFocus
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            const p = parseInt(priceValue)
                            if (!isNaN(p) && p >= 0) updatePrice(week.id, p)
                          }
                          if (e.key === 'Escape') { setEditingPrice(null); setPriceValue('') }
                        }}
                        min="0"
                      />
                      <button
                        onClick={() => {
                          const p = parseInt(priceValue)
                          if (!isNaN(p) && p >= 0) updatePrice(week.id, p)
                        }}
                        className="text-emerald-600 hover:text-emerald-800 text-xs font-bold"
                      >
                        ✓
                      </button>
                      <button
                        onClick={() => { setEditingPrice(null); setPriceValue('') }}
                        className="text-red-500 hover:text-red-700 text-xs font-bold"
                      >
                        ✗
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => { setEditingPrice(week.id); setPriceValue(String(week.price || '')) }}
                      className="text-lg font-bold text-ocean-deep hover:text-ocean-mid transition-colors cursor-pointer"
                      title="Click to edit price"
                    >
                      ${week.price?.toLocaleString() || '—'}
                    </button>
                  )}
                </div>

                <div className="text-xs text-driftwood mt-1 capitalize">{week.status}</div>

                {week.blocked_reason && (
                  <p className="text-xs text-gray-500 italic mt-1">{week.blocked_reason}</p>
                )}
                <button
                  onClick={() => toggleBlock(week.id, week.status === 'blocked')}
                  disabled={week.status === 'reserved' || week.status === 'pending'}
                  className="mt-2 w-full text-xs py-1.5 rounded-lg font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-white/60 hover:bg-white border border-current"
                >
                  {week.status === 'blocked' ? ' Unblock' : ' Block for Family'}
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Quick Price Presets */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-ocean-deep mb-3">Quick Price Presets</h3>
          <p className="text-sm text-driftwood mb-4">Select weeks above, then click a preset to apply:</p>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Standard ($1,500)', price: 1500, color: 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800' },
              { label: 'Peak ($2,000)', price: 2000, color: 'bg-blue-100 hover:bg-blue-200 text-blue-800' },
              { label: 'Holiday ($2,500)', price: 2500, color: 'bg-purple-100 hover:bg-purple-200 text-purple-800' },
            ].map((preset) => (
              <button
                key={preset.price}
                disabled={selectedWeeks.length === 0}
                onClick={async () => {
                  if (selectedWeeks.length === 0) return
                  await fetch('/api/admin/weeks', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ week_ids: selectedWeeks, price: preset.price }),
                  })
                  setSelectedWeeks([])
                  fetchWeeks()
                }}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${preset.color}`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
