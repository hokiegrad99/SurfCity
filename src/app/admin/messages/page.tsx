'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Message {
  id: string
  sender_name: string
  sender_email: string
  subject: string
  content: string
  is_read: number
  reply: string | null
  replied_at: string | null
  created_at: string
}

export default function AdminMessages() {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')

  useEffect(() => { fetchMessages() }, [])

  async function fetchMessages() {
    setLoading(true)
    try {
      const res = await fetch('/api/messages')
      const data = await res.json()
      setMessages(data.messages || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  async function markRead(id: string) {
    await fetch('/api/messages', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, is_read: true }),
    })
    fetchMessages()
  }

  async function sendReply(id: string) {
    if (!replyText.trim()) return
    await fetch('/api/messages', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, reply: replyText }),
    })
    setReplyingTo(null)
    setReplyText('')
    fetchMessages()
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-ocean text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-display">Messages</h1>
            <p className="text-ocean-pale mt-1">Answer guest questions</p>
          </div>
          <Link href="/admin" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-ocean-mid border-t-transparent rounded-full mx-auto" />
          </div>
        ) : messages.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <span className="text-4xl block mb-3">📭</span>
            <p className="text-driftwood">No messages yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`bg-white rounded-2xl shadow-sm border p-6 ${msg.is_read ? 'border-gray-100' : 'border-ocean-light'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-bold text-ocean-deep">{msg.sender_name}</h3>
                      {!msg.is_read && <span className="w-2 h-2 bg-blue-500 rounded-full" />}
                    </div>
                    <p className="text-xs text-driftwood">{msg.sender_email} · {new Date(msg.created_at).toLocaleString()}</p>
                  </div>
                  {!msg.is_read && (
                    <button onClick={() => markRead(msg.id)} className="text-xs text-ocean-mid hover:underline">Mark read</button>
                  )}
                </div>
                {msg.subject && <p className="font-medium text-sm text-gray-700 mb-1">Re: {msg.subject}</p>}
                <p className="text-driftwood text-sm leading-relaxed mt-2">{msg.content}</p>

                {msg.reply ? (
                  <div className="mt-4 bg-ocean-pale/20 border border-ocean-pale rounded-xl p-4">
                    <p className="text-xs font-bold text-ocean-mid mb-1">Your Reply ({new Date(msg.replied_at!).toLocaleString()}):</p>
                    <p className="text-sm text-gray-700">{msg.reply}</p>
                  </div>
                ) : replyingTo === msg.id ? (
                  <div className="mt-4 space-y-3">
                    <textarea
                      value={replyText}
                      onChange={e => setReplyText(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-ocean-light"
                      placeholder="Type your reply..."
                    />
                    <div className="flex space-x-2">
                      <button onClick={() => sendReply(msg.id)} className="bg-ocean-mid hover:bg-ocean-deep text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">
                        Send Reply
                      </button>
                      <button onClick={() => { setReplyingTo(null); setReplyText('') }} className="bg-gray-100 hover:bg-gray-200 text-driftwood px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => { setReplyingTo(msg.id); markRead(msg.id) }}
                    className="mt-3 text-sm text-ocean-mid hover:text-ocean-deep font-medium"
                  >
                    Reply →
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
