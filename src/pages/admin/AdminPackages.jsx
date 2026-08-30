import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, Plus, Star } from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout.jsx'
import { deletePackage, listPackages } from '../../services/adminService.js'
import { formatPrice } from '../../services/packagesService.js'

export default function AdminPackages() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [confirmId, setConfirmId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let cancelled = false
    listPackages()
      .then((data) => {
        if (!cancelled) setPackages(data)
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

  const filtered = useMemo(() => {
    if (filter === 'published') return packages.filter((p) => p.is_published)
    if (filter === 'unpublished') return packages.filter((p) => !p.is_published)
    return packages
  }, [packages, filter])

  async function handleDelete(id) {
    setDeleting(true)
    setError('')
    try {
      await deletePackage(id)
      setPackages((list) => list.filter((p) => p.id !== id))
      setConfirmId(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <AdminLayout>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-navy-900">Packages</h1>
          <p className="mt-1 text-sm text-ink-600">Create, edit, publish, and manage travel packages.</p>
        </div>
        <Link
          to="/admin/packages/new"
          className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> New package
        </Link>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      <div className="mt-6 flex gap-2" role="tablist" aria-label="Filter packages">
        {[
          ['all', 'All'],
          ['published', 'Published'],
          ['unpublished', 'Unpublished'],
        ].map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              filter === key ? 'bg-navy-900 text-cream-50' : 'bg-white text-ink-600 hover:bg-sand-100'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-24 text-ink-600">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" /> Loading…
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-sand-300 bg-white p-16 text-center">
          <p className="font-display text-xl font-semibold text-navy-900">No packages</p>
          <p className="mt-1 text-sm text-ink-600">Create your first package to start selling.</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-sand-200 bg-white">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-sand-200 bg-sand-50 text-xs uppercase tracking-wider text-ink-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Package</th>
                <th className="px-5 py-3 font-semibold">Destination</th>
                <th className="px-5 py-3 font-semibold">Price</th>
                <th className="px-5 py-3 font-semibold">Capacity</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Featured</th>
                <th className="px-5 py-3 text-end font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-sand-50/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-navy-900">{p.title}</p>
                    <p className="text-xs text-ink-500">/{p.slug}</p>
                  </td>
                  <td className="px-5 py-4 text-ink-600">{p.destination || '—'}</td>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-navy-900">{formatPrice(p.price, p.currency)}</p>
                    <p className="text-xs text-ink-500">{p.currency}</p>
                  </td>
                  <td className="px-5 py-4 text-ink-600">{p.capacity}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        p.is_published
                          ? 'bg-green-100 text-green-700'
                          : 'bg-sand-200 text-ink-600'
                      }`}
                    >
                      {p.is_published ? 'Published' : 'Unpublished'}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {p.is_featured ? (
                      <Star className="h-4 w-4 text-amber-500" aria-label="Featured" />
                    ) : (
                      <span className="text-ink-300">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        to={`/admin/packages/${p.id}/edit`}
                        className="rounded-full border border-sand-300 px-3 py-1 text-xs font-semibold text-navy-800 hover:bg-sand-100"
                      >
                        Edit
                      </Link>
                      {confirmId === p.id ? (
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          disabled={deleting}
                          className="rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {deleting ? 'Deleting…' : 'Confirm delete'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmId(p.id)
                            setTimeout(() => setConfirmId((c) => (c === p.id ? null : c)), 6000)
                          }}
                          className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Delete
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