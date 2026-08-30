// Edge Function client — talks to Supabase Edge Functions.
// Admin bearer session token is attached when present (stored in sessionStorage).

const FUNCTIONS_URL = import.meta.env.VITE_SUPABASE_URL
  ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`
  : ''

const ADMIN_TOKEN_KEY = 'onboard_admin_token'

export function getAdminToken() {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY) || ''
}

export function setAdminToken(token) {
  if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
  else sessionStorage.removeItem(ADMIN_TOKEN_KEY)
}

export async function callFunction(name, { method = 'POST', body, admin = false } = {}) {
  if (!FUNCTIONS_URL) {
    throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL.')
  }

  const headers = { 'Content-Type': 'application/json' }
  if (admin) {
    const token = getAdminToken()
    if (!token) throw new Error('Not authenticated.')
    headers.Authorization = `Bearer ${token}`
  }

  let res
  try {
    res = await fetch(`${FUNCTIONS_URL}/${name}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Network error. Please check your connection and try again.')
  }

  let data = null
  try {
    data = await res.json()
  } catch {
    // Non-JSON response (e.g. CSV export) — handled by caller.
  }

  if (!res.ok) {
    const msg = data?.error || `Request failed (${res.status}).`
    throw new Error(msg)
  }
  return data
}