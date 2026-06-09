'use client'

import { useState, useEffect } from 'react'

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

export default function ContactPage() {
  const [content, setContent] = useState<ContactContent | null>(null)
  const [formData, setFormData] = useState({
    sender_name: '',
    sender_email: '',
    subject: '',
    content: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    fetch('/api/admin/contact')
      .then(r => r.json())
      .then(data => { if (data.content) setContent(data.content) })
      .catch(() => {})
  }, [])

  const c: ContactContent = content || {
    header_title: 'Contact Us',
    header_subtitle: 'Have questions about Surf City House? We\'d love to hear from you.',
    contact_items: [
      { icon: '📍', label: 'Address', value: '123 Ocean Avenue\nSurf City, NJ 08008' },
      { icon: '📧', label: 'Email', value: 'info@surfcityhouse.com' },
      { icon: '📞', label: 'Phone', value: '(732) 555-SURF' },
    ],
    response_time_title: 'Response Time',
    response_time_text: 'We typically respond within 24 hours. For urgent inquiries, please call us directly at (732) 555-SURF.',
    booking_title: 'Ready to Book?',
    booking_text: 'Check our calendar for available weeks.',
    form_heading: 'Send Us a Message',
    form_success_message: 'Thank you! Your message has been sent. We\'ll get back to you soon.',
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to send message')
      }

      setSuccess(true)
      setFormData({ sender_name: '', sender_email: '', subject: '', content: '' })
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-ocean text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold font-display mb-2">{c.header_title}</h1>
          <p className="text-ocean-pale">{c.header_subtitle}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-xl font-bold text-ocean-deep mb-6">{c.form_heading}</h2>

              {success && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg mb-6 flex items-center space-x-2">
                  <span>✅</span>
                  <span>{c.form_success_message}</span>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={formData.sender_name}
                      onChange={e => setFormData({ ...formData, sender_name: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors"
                      placeholder="John Smith"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input
                      type="email"
                      required
                      value={formData.sender_email}
                      onChange={e => setFormData({ ...formData, sender_email: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors"
                      placeholder="john@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors"
                    placeholder="What can we help you with?"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
                  <textarea
                    required
                    rows={5}
                    value={formData.content}
                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors resize-none"
                    placeholder="Tell us what you'd like to know..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-ocean-mid hover:bg-ocean-deep text-white py-3 rounded-xl font-bold transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>

          {/* Contact Info Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-ocean-deep mb-4">Contact Information</h3>
              <div className="space-y-4">
                {c.contact_items.map((item, i) => (
                  <div key={i} className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-ocean-pale/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="text-lg">{item.icon}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{item.label}</p>
                      <p className="text-sm text-driftwood whitespace-pre-line">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-ocean-deep mb-3">{c.response_time_title}</h3>
              <p className="text-sm text-driftwood leading-relaxed">
                {c.response_time_text}
              </p>
            </div>

            <div className="bg-ocean-mid text-white rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-2">{c.booking_title}</h3>
              <p className="text-ocean-pale text-sm mb-4">
                {c.booking_text}
              </p>
              <a
                href="/calendar"
                className="block text-center bg-white text-ocean-deep py-2.5 rounded-xl font-bold hover:bg-ocean-pale transition-colors"
              >
                View Calendar
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
