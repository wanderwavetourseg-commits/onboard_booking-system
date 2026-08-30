// Reusable destination data — structural only.
// User-facing copy (name, country, duration, category, description, alt) lives
// in src/i18n/translations.js under `destinations.<id>`.
//
// Images point to remote placeholders so the design renders immediately; to use
// your own photos, drop files in /public/images/destinations/ and update the
// `image` field (e.g. '/images/destinations/dubai.webp').

export const DESTINATIONS = [
  {
    id: 'dubai',
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'turkey',
    image:
      'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'maldives',
    image:
      'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1200&q=80',
  },
]