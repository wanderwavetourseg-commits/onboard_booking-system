import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import AppHeader from '../../components/layout/AppHeader.jsx'
import { callFunction, setAdminToken } from '../../lib/functions.js'
import { useAdminAuth } from '../../context/AdminAuthContext.jsx'

const ADMIN_EMAIL = 'info@onboard-tours.com'

export default function AdminVerify() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setStatus, setEmail } = useAdminAuth()

  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [resent, setResent] = useState(false)

  const email = location.state?.email || ADMIN_EMAIL

  async function handleVerify(ev) {
    ev.preventDefault()
    if (loading) return
    setError('')
    setLoading(true)
    try {
      const res = await callFunction('admin-verify', {
        body: { email, code: code.trim() },
      })
      setAdminToken(res.session_token)
      setEmail(email)
      setStatus('authed')
      navigate('/admin/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setResending(true)
    setResent(false)
    try {
      await callFunction('admin-otp', { body: { email } })
      setResent(true)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <AppHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-sm rounded-3xl border border-sand-200 bg-white p-8 shadow-sm">
          <h1 className="font-display text-2xl font-semibold text-navy-900">
            Verification code
          </h1>
          <p className="mt-2 text-sm text-ink-600">
            Enter the 6-digit code sent to <span className="font-semibold">{email}</span>.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {error}
            </div>
          )}
          {resent && (
            <div className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700" role="status">
              A new code has been sent.
            </div>
          )}

          <form onSubmit={handleVerify} className="mt-6 space-y-4">
            <div>
              <label htmlFor="otp" className="mb-1.5 block text-sm font-semibold text-navy-900">
                Code
              </label>
              <input
                id="otp"
                inputMode="numeric"
                maxLength={6}
                pattern="[0-9]*"
                className="w-full rounded-xl border border-sand-300 bg-white px-3.5 py-2.5 text-center font-mono text-2xl tracking-[0.4em] text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                value={code}
                onChange={(ev) => setCode(ev.target.value.replace(/\D/g, '').slice(0, 6))}
                autoComplete="one-time-code"
                dir="ltr"
              />
            </div>
            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className="w-full rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Verifying…' : 'Verify'}
            </button>
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="w-full rounded-full border border-sand-300 px-4 py-2.5 text-sm font-semibold text-navy-800 transition-colors hover:bg-sand-100 disabled:opacity-60"
            >
              {resending ? 'Sending…' : 'Resend code'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}