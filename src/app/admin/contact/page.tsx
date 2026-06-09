'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface ContactItem {
  icon: string
  label: string
  value: string
}

interface ContactContent {
  header_title: string
  header_subtitle: string
  contact_items: ContactItem[]
  response_time_title: string
  response_time_text: string
  booking_title: string
  booking_text: string
  form_heading: string
  form_success_message: string
}

export default function AdminContact() {
  const [content, setContent] = useState<ContactContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { fetchContent() }, [])

  async function fetchContent() {
    try {
      const res = await fetch('/api/admin/contact')
      const data = await res.json()
      if (data.content) setContent(data.content)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  async function saveChanges() {
    if (!content) return
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      const res = await fetch('/api/admin/contact', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to save')
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  function updateContactItem(index: number, field: keyof ContactItem, value: string) {
    if (!content) return
    const items = [...content.contact_items]
    items[index] = { ...items[index], [field]: value }
    setContent({ ...content, contact_items: items })
  }

  function addContactItem() {
    if (!content) return
    setContent({ ...content, contact_items: [...content.contact_items, { icon: '📌', label: '', value: '' }] })
  }

  function removeContactItem(index: number) {
    if (!content) return
    setContent({ ...content, contact_items: content.contact_items.filter((_, i) => i !== index) })
  }

  function moveItem(arr: any[], from: number, to: number): any[] {
    const newArr = [...arr]
    const [item] = newArr.splice(from, 1)
    newArr.splice(to, 0, item)
    return newArr
  }

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-ocean-mid border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!content) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <p className="text-driftwood">Failed to load content</p>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-ocean text-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-display">Edit Contact Page</h1>
            <p className="text-ocean-pale mt-1">Update contact information and form settings</p>
          </div>
          <Link href="/admin" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Status bar */}
        <div className="flex items-center justify-between bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            {saved && <span className="text-emerald-600 font-medium text-sm">✓ Changes published successfully</span>}
            {error && <span className="text-red-600 font-medium text-sm">{error}</span>}
          </div>
          <button onClick={saveChanges} disabled={saving}
            className="bg-sunset-orange hover:bg-orange-500 text-white px-6 py-2.5 rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {saving ? 'Saving...' : '💾 Publish Changes'}
          </button>
        </div>

        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">Page Header</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input type="text" value={content.header_title} onChange={e => setContent({ ...content, header_title: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
              <textarea value={content.header_subtitle} onChange={e => setContent({ ...content, header_subtitle: e.target.value })} rows={2}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors resize-none" />
            </div>
          </div>
        </div>

        {/* Contact Items */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-ocean-deep">Contact Information</h2>
            <button onClick={addContactItem} className="text-sm text-ocean-mid hover:text-ocean-deep font-medium">+ Add Item</button>
          </div>
          <div className="space-y-4">
            {content.contact_items.map((item, i) => (
              <div key={i} className="bg-gray-50 rounded-xl p-4 space-y-3 group">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-driftwood">Item {i + 1}</span>
                  <div className="flex items-center gap-2">
                    {i > 0 && <button onClick={() => setContent({ ...content, contact_items: moveItem(content.contact_items, i, i - 1) })}
                      className="text-gray-400 hover:text-gray-600 text-xs">↑</button>}
                    {i < content.contact_items.length - 1 && <button onClick={() => setContent({ ...content, contact_items: moveItem(content.contact_items, i, i + 1) })}
                      className="text-gray-400 hover:text-gray-600 text-xs">↓</button>}
                    <button onClick={() => removeContactItem(i)} className="text-red-400 hover:text-red-600 text-xs font-bold">Remove</button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Icon</label>
                    <input type="text" value={item.icon} onChange={e => updateContactItem(i, 'icon', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-center text-xl focus:ring-2 focus:ring-ocean-light" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Label</label>
                    <input type="text" value={item.label} onChange={e => updateContactItem(i, 'label', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold focus:ring-2 focus:ring-ocean-light" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Value (use \n for line breaks)</label>
                    <input type="text" value={item.value} onChange={e => updateContactItem(i, 'value', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-ocean-light" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Response Time */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">Response Time</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input type="text" value={content.response_time_title} onChange={e => setContent({ ...content, response_time_title: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Text</label>
              <textarea value={content.response_time_text} onChange={e => setContent({ ...content, response_time_text: e.target.value })} rows={3}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors resize-none" />
            </div>
          </div>
        </div>

        {/* Booking CTA */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">Booking Call-to-Action</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
              <input type="text" value={content.booking_title} onChange={e => setContent({ ...content, booking_title: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Text</label>
              <textarea value={content.booking_text} onChange={e => setContent({ ...content, booking_text: e.target.value })} rows={2}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors resize-none" />
            </div>
          </div>
        </div>

        {/* Form Settings */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">Form Settings</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Form Heading</label>
              <input type="text" value={content.form_heading} onChange={e => setContent({ ...content, form_heading: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Success Message</label>
              <textarea value={content.form_success_message} onChange={e => setContent({ ...content, form_success_message: e.target.value })} rows={2}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors resize-none" />
            </div>
          </div>
        </div>

        {/* Bottom save */}
        <div className="flex justify-end">
          <button onClick={saveChanges} disabled={saving}
            className="bg-sunset-orange hover:bg-orange-500 text-white px-8 py-3 rounded-xl font-bold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {saving ? 'Saving...' : '💾 Publish Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
