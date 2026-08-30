import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppHeader from '../../components/layout/AppHeader.jsx'
import { callFunction } from '../../lib/functions.js'

const ADMIN_EMAIL = 'info@onboard-tours.com'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(ev) {
    ev.preventDefault()
    if (loading) return
    setError('')
    setInfo('')

    const value = email.trim().toLowerCase()
    if (value !== ADMIN_EMAIL) {
      // Generic message — do not reveal whether the address is an admin.
      setError('This address is not authorized for admin access.')
      return
    }

    setLoading(true)
    try {
      await callFunction('admin-otp', { body: { email: value } })
      setInfo('Verification code sent. Check your inbox.')
      navigate('/admin/verify', { state: { email: value } })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <AppHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm rounded-3xl border border-sand-200 bg-white p-8 shadow-sm">
          <h1 className="font-display text-2xl font-semibold text-navy-900">Admin access</h1>
          <p className="mt-2 text-sm text-ink-600">
            Enter the authorized administrator email to receive a verification code.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {error}
            </div>
          )}
          {info && (
            <div className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700" role="status">
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-sm font-semibold text-navy-900">
                Email address
              </label>
              <input
                id="admin-email"
                type="email"
                className="w-full rounded-xl border border-sand-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                placeholder="info@onboard-tours.com"
                dir="ltr"
                autoComplete="email"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Sending…' : 'Send verification code'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}