'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Photo {
  id: string
  url: string
  caption: string | null
  sort_order: number
  is_primary: number
  created_at: string
}

export default function AdminPhotos() {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [loading, setLoading] = useState(true)
  const [url, setUrl] = useState('')
  const [caption, setCaption] = useState('')
  const [isPrimary, setIsPrimary] = useState(false)
  const [uploading, setUploading] = useState(false)

  useEffect(() => { fetchPhotos() }, [])

  async function fetchPhotos() {
    setLoading(true)
    try {
      const res = await fetch('/api/photos')
      const data = await res.json()
      setPhotos(data.photos || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  async function addPhoto(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim()) return
    setUploading(true)
    try {
      await fetch('/api/admin/photos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, caption, is_primary: isPrimary }),
      })
      setUrl('')
      setCaption('')
      setIsPrimary(false)
      fetchPhotos()
    } catch (e) { console.error(e) }
    finally { setUploading(false) }
  }

  async function deletePhoto(id: string) {
    if (!confirm('Delete this photo?')) return
    try {
      await fetch(`/api/admin/photos?id=${id}`, { method: 'DELETE' })
      fetchPhotos()
    } catch (e) { console.error(e) }
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-ocean text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-display">Upload Photos</h1>
            <p className="text-ocean-pale mt-1">Manage property photos</p>
          </div>
          <Link href="/admin" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
          <h2 className="text-lg font-bold text-ocean-deep mb-4">Add Photo</h2>
          <p className="text-sm text-driftwood mb-4">
            Enter a URL to an image (e.g., from Imgur, Google Photos, or any image hosting service).
          </p>
          <form onSubmit={addPhoto} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Image URL *</label>
              <input
                type="url"
                required
                value={url}
                onChange={e => setUrl(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light"
                placeholder="https://example.com/photo.jpg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Caption</label>
                <input
                  type="text"
                  value={caption}
                  onChange={e => setCaption(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light"
                  placeholder="e.g., Ocean view from deck"
                />
              </div>
              <div className="flex items-end">
                <label className="flex items-center space-x-2 px-4 py-2.5 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={isPrimary}
                    onChange={e => setIsPrimary(e.target.checked)}
                    className="w-4 h-4 text-ocean-mid rounded"
                  />
                  <span className="text-sm text-gray-700">Set as primary photo</span>
                </label>
              </div>
            </div>
            <button
              type="submit"
              disabled={uploading}
              className="bg-ocean-mid hover:bg-ocean-deep text-white px-6 py-2.5 rounded-lg font-bold text-sm transition-colors disabled:opacity-50"
            >
              {uploading ? 'Adding...' : 'Add Photo'}
            </button>
          </form>
        </div>

        {/* Photo Grid */}
        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin w-8 h-8 border-4 border-ocean-mid border-t-transparent rounded-full mx-auto" />
          </div>
        ) : photos.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <span className="text-4xl block mb-3">📷</span>
            <p className="text-driftwood">No photos uploaded yet. Add your first photo above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {photos.map((photo) => (
              <div key={photo.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group">
                <div className="aspect-square bg-gray-100 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.url} alt={photo.caption || 'Property photo'} className="w-full h-full object-cover" />
                  <button
                    onClick={() => deletePhoto(photo.id)}
                    className="absolute top-2 right-2 bg-red-500 text-white w-8 h-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-sm"
                  >
                    ×
                  </button>
                  {photo.is_primary ? (
                    <span className="absolute top-2 left-2 bg-ocean-mid text-white text-xs px-2 py-0.5 rounded-full font-bold">Primary</span>
                  ) : null}
                </div>
                <div className="p-3">
                  <p className="text-sm text-driftwood truncate">{photo.caption || 'No caption'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
