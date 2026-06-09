import Link from 'next/link'
import { getHomeContent, getProperty } from '@/lib/db'

export const dynamic = 'force-dynamic'

export default function HomePage() {
  const content = getHomeContent()
  const property = getProperty()

  const hero = content?.hero || { badge: 'Direct Beach Access', title: 'Surf City', titleAccent: 'House', subtitle: 'Your perfect shore house getaway on the beautiful Jersey Shore. Wake up to ocean views and fall asleep to the sound of waves.' }
  const stats = content?.stats || [
    { value: '3', label: 'Bedrooms' },
    { value: '1', label: 'Bathrooms' },
    { value: '12', label: 'Max Guests' },
    { value: '🏖️', label: 'Beach Access' },
  ]
  const features = content?.features || [
    { emoji: '🌊', title: 'Steps to the Beach', description: 'Direct beach access means no carrying gear through parking lots. Walk out your door and feel the sand between your toes in seconds.' },
    { emoji: '🌅', title: 'Ocean Views', description: 'Watch breathtaking sunsets from the spacious deck. Morning coffee with ocean breezes is the best way to start your day.' },
    { emoji: '🏠', title: 'Fully Equipped', description: 'Complete kitchen, outdoor grill, hot tub, and all the beach gear you need. Just bring your swimsuit and sunscreen!' },
  ]
  const aboutHeading = content?.about_heading || 'A Shore House Like No Other'
  const aboutDescription = content?.about_description || 'Surf City House combines classic Jersey Shore charm with modern amenities. Our beautifully maintained home offers the perfect blend of comfort and coastal living.'
  const aboutBullets = content?.about_bullets || ['Private hot tub overlooking the ocean', 'Outdoor shower for sandy returns', 'Beach chairs, umbrellas & wagon included', 'Smart TVs in every room']
  const testimonial = content?.testimonial || { quote: "The perfect family beach house. We've been coming here for three summers and it feels like home. The kids love the beach access and we love the sunsets.", author: 'The Johnson Family, Repeat Guests' }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-hero text-white overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" className="w-full h-auto" preserveAspectRatio="none">
            <path d="M0,64 C180,100 360,30 540,64 C720,98 900,30 1080,64 C1260,98 1350,50 1440,64 L1440,120 L0,120 Z" fill="white" opacity="0.3"/>
            <path d="M0,80 C200,40 400,100 600,70 C800,40 1000,100 1200,70 C1350,50 1400,80 1440,70 L1440,120 L0,120 Z" fill="white" opacity="0.5"/>
            <path d="M0,96 C240,60 480,110 720,80 C960,50 1200,100 1440,80 L1440,120 L0,120 Z" fill="white"/>
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-36">
          <div className="max-w-3xl">
            <div className="inline-flex items-center bg-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 mb-6">
              <span className="text-sm font-medium">🌊 {hero.badge}</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6 font-display">
              {hero.title}<br/>
              <span className="text-ocean-light">{hero.titleAccent}</span>
            </h1>
            <p className="text-xl md:text-2xl text-ocean-pale/90 mb-8 leading-relaxed">
              {hero.subtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/calendar"
                className="bg-sunset-orange hover:bg-orange-500 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-center"
              >
                Check Availability
              </Link>
              <Link
                href="/property"
                className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-8 py-4 rounded-xl font-bold text-lg border border-white/30 transition-all duration-300 text-center"
              >
                Explore the House
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((stat: { value: string; label: string }, i: number) => (
              <div key={i} className="space-y-1">
                <div className="text-3xl font-bold text-ocean-deep">{stat.value}</div>
                <div className="text-sm text-driftwood font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Property Highlights */}
      <section className="py-16 md:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-ocean-deep mb-4 font-display">
              Why You&apos;ll Love It Here
            </h2>
            <p className="text-lg text-driftwood max-w-2xl mx-auto">
              Everything you need for the perfect beach vacation, right at your doorstep
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature: { emoji: string; title: string; description: string }, i: number) => (
              <div key={i} className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-lg transition-shadow duration-300 border border-gray-100">
                <div className="w-14 h-14 bg-ocean-pale/30 rounded-xl flex items-center justify-center mb-5">
                  <span className="text-3xl">{feature.emoji}</span>
                </div>
                <h3 className="text-xl font-bold text-ocean-deep mb-3">{feature.title}</h3>
                <p className="text-driftwood leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Photo Preview / About */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-ocean-deep mb-6 font-display">
                {aboutHeading}
              </h2>
              <p className="text-lg text-driftwood leading-relaxed mb-6">
                {aboutDescription}
              </p>
              <ul className="space-y-3 mb-8">
                {aboutBullets.map((item: string) => (
                  <li key={item} className="flex items-center space-x-3">
                    <svg className="w-5 h-5 text-seafoam-dark flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    <span className="text-driftwood">{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/property"
                className="inline-flex items-center text-ocean-mid font-semibold hover:text-ocean-deep transition-colors group"
              >
                View full property details
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </Link>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-br from-ocean-pale/30 to-seafoam/20 rounded-3xl p-8">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                  <div className="aspect-[4/3] bg-gradient-to-br from-ocean-light to-ocean-mid flex items-center justify-center">
                    <div className="text-center text-white">
                      <span className="text-6xl block mb-3">🏡</span>
                      <p className="text-lg font-medium">{property?.name || 'Surf City House'}</p>
                      <p className="text-sm text-white/80">{property?.address || '123 Ocean Avenue'}</p>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-driftwood">Weekly Rate</p>
                        <p className="text-2xl font-bold text-ocean-deep">From $1,500</p>
                      </div>
                      <Link
                        href="/calendar"
                        className="bg-sunset-orange hover:bg-orange-500 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors"
                      >
                        Book Now
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonial / CTA */}
      <section className="py-16 md:py-24 bg-gradient-ocean text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-4xl block mb-4">⭐⭐⭐⭐⭐</span>
          <blockquote className="text-2xl md:text-3xl font-display leading-relaxed mb-8">
            &ldquo;{testimonial.quote}&rdquo;
          </blockquote>
          <p className="text-ocean-pale font-medium">— {testimonial.author}</p>
          <div className="mt-10">
            <Link
              href="/calendar"
              className="bg-white text-ocean-deep hover:bg-ocean-pale px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 inline-block"
            >
              Reserve Your Week Today
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
