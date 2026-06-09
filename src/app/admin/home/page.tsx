'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface HeroContent {
  badge: string
  title: string
  titleAccent: string
  subtitle: string
}

interface StatItem {
  value: string
  label: string
}

interface FeatureItem {
  emoji: string
  title: string
  description: string
}

interface TestimonialContent {
  quote: string
  author: string
}

interface SocialLink {
  platform: string
  url: string
}

interface FooterContent {
  description: string
  socialLinks: SocialLink[]
  paymentsText: string
}

interface HomeContent {
  hero: HeroContent
  stats: StatItem[]
  features: FeatureItem[]
  about_heading: string
  about_description: string
  about_bullets: string[]
  testimonial: TestimonialContent
  footer: FooterContent
}

export default function AdminHome() {
  const [content, setContent] = useState<HomeContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { fetchContent() }, [])

  async function fetchContent() {
    try {
      const res = await fetch('/api/admin/home')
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
      const res = await fetch('/api/admin/home', {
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

  function updateHero(field: keyof HeroContent, value: string) {
    if (!content) return
    setContent({ ...content, hero: { ...content.hero, [field]: value } })
  }

  function updateStat(index: number, field: keyof StatItem, value: string) {
    if (!content) return
    const stats = [...content.stats]
    stats[index] = { ...stats[index], [field]: value }
    setContent({ ...content, stats })
  }

  function addStat() {
    if (!content) return
    setContent({ ...content, stats: [...content.stats, { value: '', label: '' }] })
  }

  function removeStat(index: number) {
    if (!content) return
    setContent({ ...content, stats: content.stats.filter((_, i) => i !== index) })
  }

  function updateFeature(index: number, field: keyof FeatureItem, value: string) {
    if (!content) return
    const features = [...content.features]
    features[index] = { ...features[index], [field]: value }
    setContent({ ...content, features })
  }

  function addFeature() {
    if (!content) return
    setContent({ ...content, features: [...content.features, { emoji: '✨', title: '', description: '' }] })
  }

  function removeFeature(index: number) {
    if (!content) return
    setContent({ ...content, features: content.features.filter((_, i) => i !== index) })
  }

  function updateAboutBullets(bullets: string[]) {
    if (!content) return
    setContent({ ...content, about_bullets: bullets })
  }

  function addAboutBullet() {
    if (!content) return
    setContent({ ...content, about_bullets: [...content.about_bullets, ''] })
  }

  function removeAboutBullet(index: number) {
    if (!content) return
    setContent({ ...content, about_bullets: content.about_bullets.filter((_, i) => i !== index) })
  }

  function updateSocialLink(index: number, field: keyof SocialLink, value: string) {
    if (!content) return
    const links = [...(content.footer?.socialLinks || [])]
    links[index] = { ...links[index], [field]: value }
    setContent({ ...content, footer: { ...content.footer, socialLinks: links } })
  }

  function addSocialLink() {
    if (!content) return
    const footer = content.footer || { description: '', socialLinks: [], paymentsText: 'Payments powered by Square' }
    setContent({ ...content, footer: { ...footer, socialLinks: [...footer.socialLinks, { platform: '', url: '' }] } })
  }

  function removeSocialLink(index: number) {
    if (!content) return
    const footer = content.footer || { description: '', socialLinks: [], paymentsText: 'Payments powered by Square' }
    setContent({ ...content, footer: { ...footer, socialLinks: footer.socialLinks.filter((_: SocialLink, i: number) => i !== index) } })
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
            <h1 className="text-3xl font-bold font-display">Edit Home Page</h1>
            <p className="text-ocean-pale mt-1">Update home page content and publish changes</p>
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
          <button
            onClick={saveChanges}
            disabled={saving}
            className="bg-sunset-orange hover:bg-orange-500 text-white px-6 py-2.5 rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : '💾 Publish Changes'}
          </button>
        </div>

        {/* Hero Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">Hero Section</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Badge Text</label>
                <input type="text" value={content.hero.badge} onChange={e => updateHero('badge', e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title Accent Color</label>
                <input type="text" value={content.hero.titleAccent} onChange={e => updateHero('titleAccent', e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Main Title</label>
              <input type="text" value={content.hero.title} onChange={e => updateHero('title', e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
              <textarea value={content.hero.subtitle} onChange={e => updateHero('subtitle', e.target.value)} rows={2}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors resize-none" />
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-ocean-deep">Quick Stats</h2>
            <button onClick={addStat} className="text-sm text-ocean-mid hover:text-ocean-deep font-medium">+ Add Stat</button>
          </div>
          <div className="space-y-3">
            {content.stats.map((stat, i) => (
              <div key={i} className="flex items-center gap-3 group">
                <input type="text" value={stat.value} onChange={e => updateStat(i, 'value', e.target.value)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-center font-bold focus:ring-2 focus:ring-ocean-light" placeholder="Value" />
                <input type="text" value={stat.label} onChange={e => updateStat(i, 'label', e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light" placeholder="Label" />
                {i > 0 && <button onClick={() => setContent({ ...content, stats: moveItem(content.stats, i, i - 1) })}
                  className="text-gray-400 hover:text-gray-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity">↑</button>}
                {i < content.stats.length - 1 && <button onClick={() => setContent({ ...content, stats: moveItem(content.stats, i, i + 1) })}
                  className="text-gray-400 hover:text-gray-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity">↓</button>}
                <button onClick={() => removeStat(i)}
                  className="text-red-400 hover:text-red-600 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">Remove</button>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-ocean-deep">Why You&apos;ll Love It Here (Features)</h2>
            <button onClick={addFeature} className="text-sm text-ocean-mid hover:text-ocean-deep font-medium">+ Add Feature</button>
          </div>
          <div className="space-y-6">
            {content.features.map((feature, i) => (
              <div key={i} className="bg-gray-50 rounded-xl p-4 space-y-3 group relative">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-driftwood">Feature {i + 1}</span>
                    {i > 0 && <button onClick={() => setContent({ ...content, features: moveItem(content.features, i, i - 1) })}
                      className="text-gray-400 hover:text-gray-600 text-xs">↑</button>}
                    {i < content.features.length - 1 && <button onClick={() => setContent({ ...content, features: moveItem(content.features, i, i + 1) })}
                      className="text-gray-400 hover:text-gray-600 text-xs">↓</button>}
                  </div>
                  <button onClick={() => removeFeature(i)}
                    className="text-red-400 hover:text-red-600 text-xs font-bold">Remove</button>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Emoji</label>
                    <input type="text" value={feature.emoji} onChange={e => updateFeature(i, 'emoji', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-center text-xl focus:ring-2 focus:ring-ocean-light" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">Title</label>
                    <input type="text" value={feature.title} onChange={e => updateFeature(i, 'title', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg font-bold focus:ring-2 focus:ring-ocean-light" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
                  <textarea value={feature.description} onChange={e => updateFeature(i, 'description', e.target.value)} rows={2}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-ocean-light resize-none" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* About Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">About Section</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Heading</label>
              <input type="text" value={content.about_heading} onChange={e => setContent({ ...content, about_heading: e.target.value })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea value={content.about_description} onChange={e => setContent({ ...content, about_description: e.target.value })} rows={3}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors resize-none" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Bullet Points</label>
                <button onClick={addAboutBullet} className="text-sm text-ocean-mid hover:text-ocean-deep font-medium">+ Add</button>
              </div>
              <div className="space-y-2">
                {content.about_bullets.map((bullet, i) => (
                  <div key={i} className="flex items-center gap-2 group">
                    <span className="text-xs font-bold text-seafoam-dark">✓</span>
                    <input type="text" value={bullet} onChange={e => {
                      const bullets = [...content.about_bullets]
                      bullets[i] = e.target.value
                      updateAboutBullets(bullets)
                    }}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-ocean-light" />
                    {i > 0 && <button onClick={() => updateAboutBullets(moveItem(content.about_bullets, i, i - 1))}
                      className="text-gray-400 hover:text-gray-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity">↑</button>}
                    {i < content.about_bullets.length - 1 && <button onClick={() => updateAboutBullets(moveItem(content.about_bullets, i, i + 1))}
                      className="text-gray-400 hover:text-gray-600 text-xs opacity-0 group-hover:opacity-100 transition-opacity">↓</button>}
                    <button onClick={() => removeAboutBullet(i)}
                      className="text-red-400 hover:text-red-600 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">Remove</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Testimonial */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">Testimonial</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quote</label>
              <textarea value={content.testimonial.quote} onChange={e => setContent({ ...content, testimonial: { ...content.testimonial, quote: e.target.value } })} rows={3}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors resize-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
              <input type="text" value={content.testimonial.author} onChange={e => setContent({ ...content, testimonial: { ...content.testimonial, author: e.target.value } })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors" />
            </div>
          </div>
        </div>

        {/* Footer Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-ocean-deep mb-4">Footer</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Footer Description</label>
              <textarea
                value={content.footer?.description || ''}
                onChange={e => setContent({ ...content, footer: { ...content.footer, description: e.target.value, socialLinks: content.footer?.socialLinks || [], paymentsText: content.footer?.paymentsText || 'Payments powered by Square' } })}
                rows={3}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors resize-none"
                placeholder="Your perfect shore house getaway..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payments Text</label>
              <input type="text" value={content.footer?.paymentsText || ''}
                onChange={e => setContent({ ...content, footer: { ...content.footer, paymentsText: e.target.value, description: content.footer?.description || '', socialLinks: content.footer?.socialLinks || [] } })}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-light focus:border-ocean-mid transition-colors"
                placeholder="Payments powered by Square"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">Social Media Links</label>
                <button onClick={addSocialLink} className="text-sm text-ocean-mid hover:text-ocean-deep font-medium">+ Add Link</button>
              </div>
              <div className="space-y-3">
                {(content.footer?.socialLinks || []).map((link: SocialLink, i: number) => (
                  <div key={i} className="flex items-center gap-3 group">
                    <input type="text" value={link.platform} onChange={e => updateSocialLink(i, 'platform', e.target.value)}
                      className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-ocean-light" placeholder="Platform" />
                    <input type="text" value={link.url} onChange={e => updateSocialLink(i, 'url', e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-ocean-light" placeholder="https://..." />
                    <button onClick={() => removeSocialLink(i)}
                      className="text-red-400 hover:text-red-600 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">Remove</button>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">Supported: Facebook, Instagram, Twitter</p>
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
