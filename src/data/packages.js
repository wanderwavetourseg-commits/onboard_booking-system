// Reusable package data — structural only.
// User-facing copy (title, destination label, tripType, days, description, alt,
// inclusions, priceLabel) lives in src/i18n/translations.js under
// `packages.<id>`.
//
// PLACEHOLDER POLICY: Until verified details or pricing are provided, the
// `priceLabel` translation says "Customized pricing available" and inclusions
// stay light. Do not add real prices or unsupported inclusions until confirmed
// by the business.

export const PACKAGES = [
  {
    id: 'dubai-city-escape',
    destinationId: 'dubai',
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    price: null,
  },
  {
    id: 'turkey-adventure',
    destinationId: 'turkey',
    image:
      'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1200&q=80',
    price: null,
  },
  {
    id: 'maldives-honeymoon',
    destinationId: 'maldives',
    image:
      'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80',
    price: null,
  },
]