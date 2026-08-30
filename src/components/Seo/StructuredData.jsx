import { COMPANY } from '../../data/company.js'

export default function StructuredData() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: COMPANY.name,
    url: COMPANY.websiteUrl,
    telephone: COMPANY.phoneDisplay,
    email: COMPANY.email,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Dubai',
      addressCountry: 'AE',
    },
    sameAs: [COMPANY.instagramUrl],
    areaServed: 'United Arab Emirates',
    description:
      'A UAE-based travel company crafting customized trips, group tours, honeymoons, flights, hotels, and complete travel experiences.',
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
