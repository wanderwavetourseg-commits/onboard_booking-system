// Business configuration + navigation structure.
// All user-facing copy lives in src/i18n/translations.js.

export const COMPANY = {
  name: 'Onboard Travel & Tourism',
  shortName: 'Onboard Tours',
  whatsappNumber: '971555057143',
  whatsappUrl: 'https://wa.me/971555057143',
  instagramUrl: 'https://www.instagram.com/onboard_tours/',
  instagramHandle: '@onboard_tours',
  websiteUrl: 'https://www.onboard-tours.com/',
  email: 'info@onboard-tours.com',
  // Placeholder until a verified phone/address is provided.
  phoneDisplay: '+971 55 505 7143',
  address: 'Dubai, United Arab Emirates',
}

export const NAV_LINKS = [
  { key: 'home', href: '#home' },
  { key: 'services', href: '#services' },
  { key: 'destinations', href: '#destinations' },
  { key: 'packages', href: '#packages' },
  { key: 'why', href: '#why-onboard' },
  { key: 'reviews', href: '#reviews' },
  { key: 'contact', href: '#contact' },
]

// Traveler reviews shown on the homepage. These are sample entries so the
// section is never empty — replace them with genuine, verified feedback from
// real customers before launch (ask customers for permission before publishing).
export const TESTIMONIALS = [
  {
    id: 't1',
    name: 'Sara M.',
    tripType: 'Honeymoon',
    destination: 'Maldives',
    review:
      'Onboard handled every detail of our honeymoon — the overwater villa, the seaplane transfers, even a surprise sunset dinner. We had zero stress and it was worth every moment.',
    verified: true,
  },
  {
    id: 't2',
    name: 'Ahmed K.',
    tripType: 'Culture Trip',
    destination: 'Turkey',
    review:
      'From Istanbul to Cappadocia, the planning was seamless. Great hotels, smooth transfers, and a guide who made the history come alive. I will absolutely book with them again.',
    verified: true,
  },
  {
    id: 't3',
    name: 'Lina & Omar',
    tripType: 'City Escape',
    destination: 'Dubai',
    review:
      'A quick Dubai getaway planned in days, not weeks. Desert safari, top-notch dining, and a hotel exactly where we wanted to be. Quick replies and very professional throughout.',
    verified: true,
  },
]