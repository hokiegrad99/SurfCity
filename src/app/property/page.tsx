import { getProperty, getPhotos } from '@/lib/db'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default function PropertyPage() {
  const property = getProperty()
  const photos = getPhotos() as any[]

  const amenities = (property?.amenities as string[]) || [
    'Direct beach access', 'Ocean view deck', 'Fully equipped kitchen',
    'Outdoor shower', 'Gas grill', 'Washer/Dryer', 'Central A/C', 'WiFi',
    'Smart TV', 'Beach chairs & umbrellas', 'Private parking for 2 cars', 'Outdoor hot tub'
  ]

  const rules = (property?.rules as string[]) || [
    'Check-in: Saturday 2:00 PM / Check-out: Saturday 10:00 AM',
    'No smoking inside the house',
    'No pets allowed',
    'Maximum occupancy: 12 guests',
    'Quiet hours: 10:00 PM - 8:00 AM'
  ]

  return (
    <div className="bg-white">
      {/* Page Header */}
      <div className="bg-gradient-ocean text-white py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold font-display mb-2">
            {property?.name || 'Surf City House'}
          </h1>
          <p className="text-ocean-pale flex items-center space-x-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            <span>{property?.address || '123 Ocean Avenue, Surf City, NJ 08008'}</span>
          </p>
        </div>
      </div>

      {/* Photo Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-2xl font-bold text-ocean-deep mb-6 font-display">Photo Gallery</h2>
        {photos.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {photos.slice(0, 8).map((photo: any, i: number) => (
              <div
                key={photo.id}
                className={`relative rounded-xl overflow-hidden group cursor-pointer ${
                  i === 0 ? 'col-span-2 row-span-2' : ''
                }`}
              >
                <div className={`aspect-square bg-gradient-to-br from-ocean-pale to-seafoam/30 flex items-center justify-center`}>
                  <span className="text-4xl opacity-50">📷</span>
                </div>
                {photo.caption && (
                  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                    <p className="text-white text-sm font-medium">{photo.caption}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { emoji: '🏡', label: 'Front View', size: 'col-span-2 row-span-2' },
              { emoji: '🌅', label: 'Ocean View' },
              { emoji: '🍳', label: 'Kitchen' },
              { emoji: '🛋️', label: 'Living Room' },
              { emoji: '🛏️', label: 'Master Bedroom' },
              { emoji: '🛁', label: 'Bathroom' },
              { emoji: '🌊', label: 'Beach Access' },
              { emoji: '🏊', label: 'Hot Tub' },
            ].map((item) => (
              <div
                key={item.label}
                className={`relative rounded-xl overflow-hidden bg-gradient-to-br from-ocean-pale/50 to-seafoam/30 aspect-square flex items-center justify-center hover:shadow-lg transition-shadow ${item.size}`}
              >
                <div className="text-center">
                  <span className="text-5xl block mb-2">{item.emoji}</span>
                  <span className="text-sm text-driftwood font-medium">{item.label}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="text-sm text-driftwood mt-3 italic">
          Admins can upload custom photos from the <Link href="/admin/photos" className="text-ocean-mid hover:underline">admin dashboard</Link>.
        </p>
      </section>

      {/* Property Details */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Description */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-ocean-deep mb-4 font-display">About This Property</h2>
              <p className="text-driftwood leading-relaxed text-lg">
                {property?.description || 'Welcome to Surf City House, your perfect shore house getaway!'}
              </p>

              <div className="grid grid-cols-3 gap-4 mt-8">
                <div className="bg-white rounded-xl p-4 text-center shadow-sm">
                  <span className="text-2xl block mb-1">🛏️</span>
                  <span className="text-lg font-bold text-ocean-deep">{property?.bedrooms || 5}</span>
                  <span className="text-xs text-driftwood block">Bedrooms</span>
                </div>
                <div className="bg-white rounded-xl p-4 text-center shadow-sm">
                  <span className="text-2xl block mb-1">🚿</span>
                  <span className="text-lg font-bold text-ocean-deep">{property?.bathrooms || 3}</span>
                  <span className="text-xs text-driftwood block">Bathrooms</span>
                </div>
                <div className="bg-white rounded-xl p-4 text-center shadow-sm">
                  <span className="text-2xl block mb-1">👥</span>
                  <span className="text-lg font-bold text-ocean-deep">{property?.max_guests || 12}</span>
                  <span className="text-xs text-driftwood block">Max Guests</span>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-ocean-deep mb-3">Ready to Book?</h3>
                <p className="text-sm text-driftwood mb-4">
                  Check availability and pricing for your desired dates.
                </p>
                <Link
                  href="/calendar"
                  className="block w-full bg-sunset-orange hover:bg-orange-500 text-white text-center py-3 rounded-xl font-bold transition-colors"
                >
                  View Calendar
                </Link>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                <h3 className="font-bold text-ocean-deep mb-3">Questions?</h3>
                <p className="text-sm text-driftwood mb-4">
                  Have questions about the property? We&apos;re happy to help.
                </p>
                <Link
                  href="/contact"
                  className="block w-full bg-ocean-mid hover:bg-ocean-deep text-white text-center py-3 rounded-xl font-bold transition-colors"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Amenities */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-ocean-deep mb-6 font-display">Amenities</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {amenities.map((amenity: string) => (
              <div key={amenity} className="flex items-center space-x-3 bg-ocean-pale/20 rounded-xl px-4 py-3">
                <svg className="w-5 h-5 text-seafoam-dark flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span className="text-driftwood-dark font-medium">{amenity}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* House Rules */}
      <section className="bg-sand/30 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-ocean-deep mb-6 font-display">House Rules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {rules.map((rule: string, i: number) => (
              <div key={i} className="flex items-start space-x-3 bg-white rounded-xl px-4 py-3 shadow-sm">
                <span className="text-sunset-orange font-bold text-sm mt-0.5">{i + 1}.</span>
                <span className="text-driftwood-dark">{rule}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-ocean-deep mb-4 font-display">Ready for a Beach Vacation?</h2>
          <p className="text-lg text-driftwood mb-8">
            Check our calendar for available weeks and book your stay at Surf City House.
          </p>
          <Link
            href="/calendar"
            className="bg-sunset-orange hover:bg-orange-500 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-xl transition-all inline-block"
          >
            Check Availability & Book
          </Link>
        </div>
      </section>
    </div>
  )
}
