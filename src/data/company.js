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

// Verified reviews slot. Until real customer feedback is provided this stays
// empty and the section shows its clearly-marked placeholder state.
export const TESTIMONIALS = []