import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getAdminToken, setAdminToken } from '../lib/functions.js'
import { callFunction } from '../lib/functions.js'

const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('loading') // loading | authed | guest

  useEffect(() => {
    let cancelled = false
    async function validate() {
      const t = getAdminToken()
      if (!t) {
        if (!cancelled) setStatus('guest')
        return
      }
      try {
        const res = await callFunction('admin-session-check', { method: 'GET', admin: true })
        if (cancelled) return
        setEmail(res.email)
        setStatus('authed')
      } catch {
        setAdminToken('')
        if (!cancelled) setStatus('guest')
      }
    }
    validate()
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo(
    () => ({
      status,
      email,
      setStatus,
      setEmail,
    }),
    [status, email]
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAdminAuth = () => useContext(AdminAuthContext)