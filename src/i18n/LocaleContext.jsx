import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from './translations.js'

const LocaleContext = createContext(null)

function lookup(dict, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), dict)
}

const LOCALES = [
  { code: 'en', name: 'English (EN)' },
  { code: 'ar', name: 'العربية (AR)' },
]

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState(() => {
    const stored = localStorage.getItem('onboard-locale')
    return stored === 'ar' ? 'ar' : 'en'
  })

  const isArabic = locale === 'ar'

  useEffect(() => {
    const html = document.documentElement
    html.lang = locale
    html.dir = isArabic ? 'rtl' : 'ltr'
    localStorage.setItem('onboard-locale', locale)
  }, [locale, isArabic])

  const t = useCallback(
    (path) => {
      const value = lookup(translations[locale], path)
      if (value == null) return lookup(translations.en, path) ?? path
      return value
    },
    [locale]
  )

  const changeLocale = useCallback((code) => {
    if (code === 'en' || code === 'ar') setLocale(code)
  }, [])

  const value = useMemo(
    () => ({ locale, isArabic, dir: isArabic ? 'rtl' : 'ltr', t, changeLocale }),
    [locale, isArabic, t, changeLocale]
  )

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLocale() {
  const ctx = useContext(LocaleContext)
  if (!ctx) {
    throw new Error('useLocale must be used within LocaleProvider')
  }
  return ctx
}

// eslint-disable-next-line react-refresh/only-export-components
export { LOCALES }