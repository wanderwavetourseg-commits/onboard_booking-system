// Configuration for the trip inquiry form and WhatsApp message generation.
// Option labels come from the active locale's translations, keyed by
// `TRIP_TYPE_KEYS`, `BUDGET_KEYS`, and `CONTACT_METHOD_KEYS`:
//   - TRIP_TYPES use `tripType.<key>`
//   - BUDGET_RANGES use `budget.<key>`
//   - CONTACT_METHODS use `contactMethod.<key>`

export const TRIP_TYPE_KEYS = [
  'customizedTrip',
  'groupTour',
  'honeymoon',
  'familyHoliday',
  'corporateTravel',
  'luxuryEscape',
  'seasonalPackage',
  'other',
]

export const BUDGET_KEYS = ['under5k', '5to10k', '10to20k', '20to50k', 'above50k', 'notSure']

export const CONTACT_METHOD_KEYS = ['whatsapp', 'email', 'phone']

export const COUNTRY_CODES = [
  { code: '+971', label: 'UAE (+971)' },
  { code: '+966', label: 'Saudi Arabia (+966)' },
  { code: '+974', label: 'Qatar (+974)' },
  { code: '+965', label: 'Kuwait (+965)' },
  { code: '+961', label: 'Lebanon (+961)' },
  { code: '+962', label: 'Jordan (+962)' },
  { code: '+20', label: 'Egypt (+20)' },
  { code: '+91', label: 'India (+91)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+1', label: 'USA/Canada (+1)' },
  { code: '+49', label: 'Germany (+49)' },
  { code: '+33', label: 'France (+33)' },
  { code: '+7', label: 'Russia (+7)' },
  { code: '+86', label: 'China (+86)' },
]

export const EMPTY_FIELDS = {
  name: '',
  countryCode: '+971',
  phone: '',
  email: '',
  destination: '',
  departureCity: '',
  travelDates: '',
  adults: 2,
  children: 0,
  tripType: '',
  budget: '',
  contactMethod: 'WhatsApp',
  requirements: '',
}

// Builds the structured WhatsApp message described in the brief.
// `labels` is the active locale's `wa.*` translation group.
export function buildWhatsAppMessage(data, labels) {
  const dash = labels.empty || '-'
  return [
    labels.intro,
    '',
    `${labels.name} ${data.name || dash}`,
    `${labels.destination} ${data.destination || dash}`,
    `${labels.departureCity} ${data.departureCity || dash}`,
    `${labels.travelDates} ${data.travelDates || dash}`,
    `${labels.adults} ${data.adults ?? dash}`,
    `${labels.children} ${data.children ?? dash}`,
    `${labels.tripType} ${data.tripType || dash}`,
    `${labels.budget} ${data.budget || dash}`,
    `${labels.requirements} ${data.requirements || dash}`,
  ].join('\n')
}