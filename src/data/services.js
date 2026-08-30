// Travel services data — structural only.
// User-facing copy (title, description, action label) lives in
// src/i18n/translations.js under `services.<id>`; the action label key and href
// stay here.

export const SERVICES = [
  { id: 'customized', icon: 'route', actionKey: 'common.planYourTrip', href: '#contact' },
  { id: 'group', icon: 'users', actionKey: 'common.enquireNow', href: '#contact' },
  { id: 'honeymoon', icon: 'heart', actionKey: 'common.planYourTrip', href: '#contact' },
  { id: 'visa', icon: 'file-check', actionKey: 'common.askQuestion', href: '#contact' },
  { id: 'flight-hotel', icon: 'plane', actionKey: 'common.getQuote', href: '#contact' },
  { id: 'seasonal', icon: 'calendar', actionKey: 'common.explorePackages', href: '#packages' },
]