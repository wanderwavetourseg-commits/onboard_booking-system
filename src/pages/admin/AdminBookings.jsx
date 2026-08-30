import { useCallback, useEffect, useState } from 'react'
import { Download, Loader2, Search } from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout.jsx'
import { cancelBooking, listBookings, refundBooking } from '../../services/adminService.js'
import { formatPrice } from '../../services/packagesService.js'

const STATUSES = ['all', 'pending', 'payment_processing', 'paid', 'cancelled', 'failed', 'refunded']
const STATUS_COLORS = {
  pending: 'bg-amber-100 text-amber-700',
  payment_processing: 'bg-sky-100 text-sky-700',
  paid: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  failed: 'bg-red-100 text-red-700',
  refunded: 'bg-purple-100 text-purple-700',
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [actionId, setActionId] = useState(null)
  const [actionType, setActionType] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await listBookings({
        search: search || undefined,
        status: status !== 'all' ? status : undefined,
        from: from || undefined,
        to: to || undefined,
      })
      setBookings(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [search, status, from, to])

  useEffect(() => {
    const timer = setTimeout(load, 250)
    return () => clearTimeout(timer)
  }, [load])

  async function handleAction(id, type) {
    setBusy(true)
    setError('')
    try {
      if (type === 'cancel') await cancelBooking(id)
      else if (type === 'refund') await refundBooking(id)
      await load()
      setActionId(null)
      setActionType(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function exportCsv() {
    const params = new URLSearchParams({ export: 'csv' })
    if (status !== 'all') params.set('status', status)
    const token = sessionStorage.getItem('onboard_admin_token') || ''
    fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-bookings?${params}`,
      { headers: { Authorization: `Bearer ${token}` } }
    )
      .then((res) => {
        if (!res.ok) throw new Error('Export failed.')
        return res.blob()
      })
      .then((blob) => {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'bookings.csv'
        a.click()
        URL.revokeObjectURL(url)
      })
      .catch((err) => setError(err.message))
  }

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-navy-900">Bookings</h1>
          <p className="mt-1 text-sm text-ink-600">Search, review, and manage all booking requests.</p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-full border border-sand-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-800 hover:bg-sand-100"
        >
          <Download className="h-4 w-4" aria-hidden="true" /> Export CSV
        </button>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-sand-200 bg-white p-4 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search name, email, reference, or package…"
            className="w-full rounded-xl border border-sand-300 bg-white py-2.5 ps-10 pe-3.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <select
            className="rounded-xl border border-sand-300 bg-white px-3 py-2.5 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by status"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === 'all' ? 'All statuses' : s}
              </option>
            ))}
          </select>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-xl border border-sand-300 bg-white px-3 py-2.5 text-sm" aria-label="From date" />
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-xl border border-sand-300 bg-white px-3 py-2.5 text-sm" aria-label="To date" />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-24 text-ink-600">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" /> Loading…
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-sand-300 bg-white p-16 text-center">
          <p className="font-display text-xl font-semibold text-navy-900">No bookings</p>
          <p className="mt-1 text-sm text-ink-600">Bookings from the website will appear here.</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-sand-200 bg-white">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-sand-200 bg-sand-50 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Reference</th>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Package</th>
                <th className="px-4 py-3 font-semibold">Travel date</th>
                <th className="px-4 py-3 font-semibold">Travelers</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-end font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-sand-50/60">
                  <td className="px-4 py-4">
                    <p className="font-semibold text-navy-900">{b.booking_reference}</p>
                    <p className="text-xs text-ink-500">{new Date(b.created_at).toLocaleDateString()}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-navy-900">{b.customer_name}</p>
                    <p className="max-w-[180px] truncate text-xs text-ink-500">
                      {b.customer_email} · {b.customer_phone}
                    </p>
                  </td>
                  <td className="px-4 py-4 text-ink-600">{b.packages?.title ?? '—'}</td>
                  <td className="px-4 py-4 text-ink-600">{b.travel_date}</td>
                  <td className="px-4 py-4 text-ink-600">{b.travelers_count}</td>
                  <td className="px-4 py-4 font-semibold text-navy-900">
                    {formatPrice(b.total_amount, b.currency)}
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_COLORS[b.status] || 'bg-sand-200 text-ink-600'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {['pending', 'payment_processing'].includes(b.status) && (
                        <button
                          type="button"
                          onClick={() => {
                            setActionId(b.id)
                            setActionType('cancel')
                          }}
                          disabled={busy}
                          className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      )}
                      {b.status === 'paid' && (
                        <button
                          type="button"
                          onClick={() => {
                            setActionId(b.id)
                            setActionType('refund')
                          }}
                          disabled={busy}
                          className="rounded-full border border-purple-200 px-3 py-1 text-xs font-semibold text-purple-700 hover:bg-purple-50 disabled:opacity-60"
                        >
                          Refund
                        </button>
                      )}
                      {actionId === b.id && (
                        <button
                          type="button"
                          onClick={() => handleAction(b.id, actionType)}
                          disabled={busy}
                          className="rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {actionType === 'cancel' ? 'Confirm cancel' : 'Confirm refund'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  )
}