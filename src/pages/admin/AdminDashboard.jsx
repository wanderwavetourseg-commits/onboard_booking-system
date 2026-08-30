import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarClock,
  CheckCircle2,
  Loader2,
  Package,
  Wallet,
} from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout.jsx'
import { callFunction } from '../../lib/functions.js'
import { formatPrice } from '../../services/packagesService.js'

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-5">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10 text-brand-600">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="text-sm font-semibold text-ink-600">{label}</p>
      </div>
      <p className="mt-3 font-display text-3xl font-bold text-navy-900">{value}</p>
      {sub && <p className="mt-1 text-xs text-ink-500">{sub}</p>}
    </div>
  )
}

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    callFunction('admin-dashboard', { method: 'GET', admin: true })
      .then((res) => {
        if (!cancelled) setData(res)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center gap-3 py-24 text-ink-600">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" /> Loading dashboard…
        </div>
      </AdminLayout>
    )
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700" role="alert">
          {error}
        </div>
      </AdminLayout>
    )
  }

  const { stats, recentBookings = [], upcomingTrips = [], packagePerformance = [] } = data
  const revenueRows = Object.entries(stats.revenueByCurrency || {})

  return (
    <AdminLayout>
      <h1 className="font-display text-3xl font-semibold text-navy-900">Dashboard</h1>
      <p className="mt-1 text-sm text-ink-600">Overview of packages, bookings, and revenue.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Package} label="Total packages" value={stats.totalPackages} />
        <StatCard
          icon={CheckCircle2}
          label="Published"
          value={`${stats.publishedPackages}`}
          sub={`${stats.unpublishedPackages} unpublished`}
        />
        <StatCard icon={Wallet} label="Bookings" value={stats.totalBookings} />
        <StatCard
          icon={CalendarClock}
          label="Pending payments"
          value={stats.pendingPayments}
          sub={`${stats.paidBookings} paid · ${stats.cancelledBookings} cancelled`}
        />
      </div>

      {revenueRows.length > 0 && (
        <div className="mt-6 rounded-2xl border border-sand-200 bg-white p-5">
          <p className="text-sm font-semibold text-ink-600">Revenue (paid bookings)</p>
          <div className="mt-2 flex flex-wrap gap-6">
            {revenueRows.map(([currency, amount]) => (
              <p key={currency} className="font-display text-2xl font-bold text-navy-900">
                {formatPrice(amount, currency)}
              </p>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-sand-200 bg-white p-5">
          <h2 className="font-display text-lg font-semibold text-navy-900">Recent bookings</h2>
          <div className="mt-3 divide-y divide-sand-100">
            {recentBookings.length === 0 && (
              <p className="py-4 text-sm text-ink-500">No bookings yet.</p>
            )}
            {recentBookings.slice(0, 6).map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-900">{b.customer_name}</p>
                  <p className="truncate text-xs text-ink-500">
                    {b.packages?.title ?? '—'} · {b.travel_date}
                  </p>
                </div>
                <div className="shrink-0 text-end">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      b.status === 'paid'
                        ? 'bg-green-100 text-green-700'
                        : b.status === 'cancelled'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {b.status}
                  </span>
                  <p className="mt-1 text-xs text-ink-600">
                    {formatPrice(b.total_amount, b.currency)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-sand-200 bg-white p-5">
          <h2 className="font-display text-lg font-semibold text-navy-900">Upcoming trips</h2>
          <div className="mt-3 divide-y divide-sand-100">
            {upcomingTrips.length === 0 && <p className="py-4 text-sm text-ink-500">No upcoming trips.</p>}
            {upcomingTrips.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-900">
                    {b.packages?.title ?? '—'}
                  </p>
                  <p className="text-xs text-ink-500">
                    {b.travel_date} · {b.travelers_count} traveler(s)
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold text-ink-600">{b.booking_reference}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-8 rounded-2xl border border-sand-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-navy-900">Package performance</h2>
          <Link to="/admin/packages" className="text-sm font-semibold text-brand-600 hover:underline">
            Manage packages
          </Link>
        </div>
        <div className="mt-3 divide-y divide-sand-100">
          {packagePerformance.length === 0 && (
            <p className="py-4 text-sm text-ink-500">No packages yet. Create your first package.</p>
          )}
          {packagePerformance.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-4 py-3">
              <p className="truncate text-sm font-semibold text-navy-900">{p.title}</p>
              <p className="shrink-0 text-xs text-ink-600">
                {p.bookings} booking(s) · {p.revenue} revenue
              </p>
            </div>
          ))}
        </div>
      </section>
    </AdminLayout>
  )
}