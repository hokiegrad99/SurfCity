'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface PropertyData {
  name: string
  description: string
  address: string
  bedrooms: number
  bathrooms: number
  max_guests: number
  amenities: string[]
  rules: string[]
}

export default function AdminContent() {
  const [property, setProperty] = useState<PropertyData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  // Editable state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [address, setAddress] = useState('')
  const [bedrooms, setBedrooms] = useState(3)
  const [bathrooms, setBathrooms] = useState(1)
  const [maxGuests, setMaxGuests] = useState(12)
  const [amenities, setAmenities] = useState<string[]>([])
  const [rules, setRules] = useState<string[]>([])
  const [newAmenity, setNewAmenity] = useState('')
  const [newRule, setNewRule] = useState('')
  const [editingAmenity, setEditingAmenity] = useState<number | null>(null)
  const [editingRule, setEditingRule] = useState<number | null>(null)
  const [amenityValue, setAmenityValue] = useState('')
  const [ruleValue, setRuleValue] = useState('')

  useEffect(() => { fetchProperty() }, [])

  async function fetchProperty() {
    try {
      const res = await fetch('/api/admin/property')
      const data = await res.json()
      if (data.property) {
        setProperty(data.property)
        setName(data.property.name)
        setDescription(data.property.description)
        setAddress(data.property.address)
        setBedrooms(data.property.bedrooms)
        setBathrooms(data.property.bathrooms)
        setMaxGuests(data.property.max_guests)
        setAmenities(data.property.amenities || [])
        setRules(data.property.rules || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function saveChanges() {
    setSaving(true)
    setError('')
    setSaved(false)
    try {
      const res = await fetch('/api/admin/property', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name, description, address,
          bedrooms, bathrooms, max_guests: maxGuests,
          amenities, rules
        }),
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

  function addAmenity() {
    if (newAmenity.trim()) {
      setAmenities([...amenities, newAmenity.trim()])
      setNewAmenity('')
    }
  }

  function removeAmenity(index: number) {
    setAmenities(amenities.filter((_, i) => i !== index))
  }

  function addRule() {
    if (newRule.trim()) {
      setRules([...rules, newRule.trim()])
      setNewRule('')
    }
  }

  function removeRule(index: number) {
    setRules(rules.filter((_, i) => i !== index))
  }

  function moveItem(arr: string[], from: number, to: number): string[] {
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

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-gradient-ocean text-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-display">Edit Property Content</h1>
            <p className="text-ocean-pale mt-1">Update property details and publish changes to the live site</p>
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
            {saved && (
              <span className="text-emerald-600 font-medium text-sm flex items-center gap-1">
                ✓ Changes published successfully
              </span>
            )}
            {error && (
              <span className="text-red-600 font-medium text-sm">{error}</span>
            )}
          </div>
          <button
            onClick={saveChanges}
            disabled={saving}
            className="bg-sunset-orange hover:bg-orange-500 text-white px-6 py-2.5 rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                Saving...
              </>
            ) : (
              <>💾 Publish Changes</>
            )}
          </button>
        </div>

        {/* Basic Info */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Property Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description (About This Property)</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors resize-none"
              />
            </div>
          </div>
        </div>

        {/* Property Details */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">Property Details</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">🛏️ Bedrooms</label>
              <input
                type="number"
                value={bedrooms}
                onChange={e => setBedrooms(parseInt(e.target.value) || 0)}
                min="1"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors text-center text-lg font-bold"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">🚿 Bathrooms</label>
              <input
                type="number"
                value={bathrooms}
                onChange={e => setBathrooms(parseInt(e.target.value) || 0)}
                min="1"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors text-center text-lg font-bold"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">👥 Max Guests</label>
              <input
                type="number"
                value={maxGuests}
                onChange={e => setMaxGuests(parseInt(e.target.value) || 0)}
                min="1"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors text-center text-lg font-bold"
              />
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">Amenities</h2>
          <div className="space-y-2 mb-4">
            {amenities.map((amenity, i) => (
              <div key={i} className="flex items-center gap-2 group">
                {editingAmenity === i ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="text"
                      value={amenityValue}
                      onChange={e => setAmenityValue(e.target.value)}
                      className="flex-1 px-3 py-1.5 border border-ocean-light rounded-lg text-sm focus:ring-2 focus:ring-ocean-light"
                      autoFocus
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          const updated = [...amenities]
                          updated[i] = amenityValue
                          setAmenities(updated)
                          setEditingAmenity(null)
                        }
                        if (e.key === 'Escape') setEditingAmenity(null)
                      }}
                    />
                    <button onClick={() => {
                      const updated = [...amenities]
                      updated[i] = amenityValue
                      setAmenities(updated)
                      setEditingAmenity(null)
                    }} className="text-emerald-600 hover:text-emerald-800 text-sm font-bold">✓</button>
                    <button onClick={() => setEditingAmenity(null)} className="text-red-500 hover:text-red-700 text-sm font-bold">✗</button>
                  </div>
                ) : (
                  <>
                    <span className="flex-1 px-3 py-1.5 bg-ocean-pale/20 rounded-lg text-sm text-driftwood-dark">{amenity}</span>
                    <button
                      onClick={() => { setEditingAmenity(i); setAmenityValue(amenity) }}
                      className="text-ocean-mid hover:text-ocean-deep text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                    >Edit</button>
                    <button
                      onClick={() => removeAmenity(i)}
                      className="text-red-400 hover:text-red-600 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                    >Remove</button>
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newAmenity}
              onChange={e => setNewAmenity(e.target.value)}
              placeholder="Add new amenity..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-ocean-light"
              onKeyDown={e => { if (e.key === 'Enter') addAmenity() }}
            />
            <button onClick={addAmenity} className="bg-ocean-mid hover:bg-ocean-deep text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">
              + Add
            </button>
          </div>
        </div>

        {/* House Rules */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">House Rules</h2>
          <div className="space-y-2 mb-4">
            {rules.map((rule, i) => (
              <div key={i} className="flex items-center gap-2 group">
                {editingRule === i ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="text"
                      value={ruleValue}
                      onChange={e => setRuleValue(e.target.value)}
                      className="flex-1 px-3 py-1.5 border border-ocean-light rounded-lg text-sm focus:ring-2 focus:ring-ocean-light"
                      autoFocus
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          const updated = [...rules]
                          updated[i] = ruleValue
                          setRules(updated)
                          setEditingRule(null)
                        }
                        if (e.key === 'Escape') setEditingRule(null)
                      }}
                    />
                    <button onClick={() => {
                      const updated = [...rules]
                      updated[i] = ruleValue
                      setRules(updated)
                      setEditingRule(null)
                    }} className="text-emerald-600 hover:text-emerald-800 text-sm font-bold">✓</button>
                    <button onClick={() => setEditingRule(null)} className="text-red-500 hover:text-red-700 text-sm font-bold">✗</button>
                  </div>
                ) : (
                  <>
                    <span className="text-xs font-bold text-sunset-orange mt-0.5">{i + 1}.</span>
                    <span className="flex-1 px-3 py-1.5 bg-sand/30 rounded-lg text-sm text-driftwood-dark">{rule}</span>
                    {i > 0 && (
                      <button
                        onClick={() => setRules(moveItem(rules, i, i - 1))}
                        className="text-gray-400 hover:text-gray-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      >↑</button>
                    )}
                    {i < rules.length - 1 && (
                      <button
                        onClick={() => setRules(moveItem(rules, i, i + 1))}
                        className="text-gray-400 hover:text-gray-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      >↓</button>
                    )}
                    <button
                      onClick={() => { setEditingRule(i); setRuleValue(rule) }}
                      className="text-ocean-mid hover:text-ocean-deep text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                    >Edit</button>
                    <button
                      onClick={() => removeRule(i)}
                      className="text-red-400 hover:text-red-600 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                    >Remove</button>
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newRule}
              onChange={e => setNewRule(e.target.value)}
              placeholder="Add new rule..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-ocean-light"
              onKeyDown={e => { if (e.key === 'Enter') addRule() }}
            />
            <button onClick={addRule} className="bg-ocean-mid hover:bg-ocean-deep text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">
              + Add
            </button>
          </div>
        </div>

        {/* Bottom save button */}
        <div className="flex justify-end">
          <button
            onClick={saveChanges}
            disabled={saving}
            className="bg-sunset-orange hover:bg-orange-500 text-white px-8 py-3 rounded-xl font-bold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : '💾 Publish Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
