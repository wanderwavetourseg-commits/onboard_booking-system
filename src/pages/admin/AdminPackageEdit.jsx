import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2, Plus, Trash2 } from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout.jsx'
import { createPackage, getPackage, updatePackage, uploadImage } from '../../services/adminService.js'

const inputBase =
  'w-full rounded-xl border border-sand-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20'
const labelBase = 'mb-1.5 block text-sm font-semibold text-navy-900'

function Field({ label, htmlFor, required, hint, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelBase}>
        {label}
        {required && (
          <span className="text-brand-600" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
    </div>
  )
}

const emptyForm = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  destination: '',
  duration: '',
  price: '',
  currency: 'AED',
  capacity: 10,
  included_services_text: '',
  excluded_services_text: '',
  itinerary_text: '',
  meeting_point: '',
  important_notes: '',
  cover_image_url: '',
  gallery_image_urls: [],
  is_published: false,
  is_featured: false,
}

function parseIncluded(text) {
  return text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)
}

function parseItinerary(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const m = line.match(/^(.+?)\s*[-–:]\s*(.+)$/)
      return m ? { title: m[1].trim(), description: m[2].trim() } : { title: line, description: '' }
    })
}

function formToPayload(form) {
  return {
    title: form.title,
    slug: form.slug,
    summary: form.summary,
    description: form.description,
    destination: form.destination,
    duration: form.duration,
    price: form.price === '' ? 0 : Number(form.price),
    currency: form.currency,
    capacity: Number(form.capacity),
    included_services: parseIncluded(form.included_services_text),
    excluded_services: parseIncluded(form.excluded_services_text),
    itinerary: parseItinerary(form.itinerary_text),
    meeting_point: form.meeting_point,
    important_notes: form.important_notes,
    cover_image_url: form.cover_image_url,
    gallery_image_urls: form.gallery_image_urls,
    is_published: form.is_published,
    is_featured: form.is_featured,
  }
}

function payloadToForm(p) {
  return {
    ...emptyForm,
    ...p,
    price: p.price != null ? String(p.price) : '',
    included_services_text: (p.included_services ?? []).join('\n'),
    excluded_services_text: (p.excluded_services ?? []).join('\n'),
    itinerary_text: (p.itinerary ?? [])
      .map((d) => (d.title && d.description ? `${d.title} - ${d.description}` : (d.title ?? '')))
      .join('\n'),
    gallery_image_urls: p.gallery_image_urls ?? [],
  }
}

export default function AdminPackageEdit() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()

  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    if (isNew) return
    let cancelled = false
    getPackage(id)
      .then((p) => {
        if (!cancelled) {
          setForm(payloadToForm(p))
          setPreview(p.cover_image_url)
        }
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
  }, [id, isNew])

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }))

  async function handleCoverUpload(ev) {
    const file = ev.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const url = await uploadImage(file)
      set('cover_image_url', url)
      setPreview(url)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  async function handleGalleryUpload(ev) {
    const files = Array.from(ev.target.files ?? [])
    if (!files.length) return
    setUploading(true)
    setError('')
    try {
      const urls = []
      for (const file of files) {
        urls.push(await uploadImage(file))
      }
      set('gallery_image_urls', [...(form.gallery_image_urls || []), ...urls])
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  function removeGallery(idx) {
    set('gallery_image_urls', (form.gallery_image_urls || []).filter((_, i) => i !== idx))
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    try {
      const payload = formToPayload(form)
      if (isNew) {
        await createPackage(payload)
      } else {
        await updatePackage(id, payload)
      }
      navigate('/admin/packages')
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <Link
          to="/admin/packages"
          className="inline-flex items-center gap-2 text-sm font-semibold text-ink-600 hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to packages
        </Link>
        <h1 className="mt-2 font-display text-3xl font-semibold text-navy-900">
          {isNew ? 'New package' : 'Edit package'}
        </h1>
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-24 text-ink-600">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" /> Loading…
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          <section className="rounded-2xl border border-sand-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-navy-900">Basics</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Field label="Title" htmlFor="p-title" required>
                <input id="p-title" className={inputBase} value={form.title} onChange={(e) => set('title', e.target.value)} />
              </Field>
              <Field
                label="Slug"
                htmlFor="p-slug"
                required
                hint="Used in the public URL: /packages/your-slug"
              >
                <input
                  id="p-slug"
                  className={inputBase}
                  value={form.slug}
                  onChange={(e) => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}
                  dir="ltr"
                />
              </Field>
              <Field label="Summary" htmlFor="p-summary" required>
                <input className={inputBase} id="p-summary" value={form.summary} onChange={(e) => set('summary', e.target.value)} />
              </Field>
              <Field label="Destination" htmlFor="p-dest">
                <input className={inputBase} id="p-dest" value={form.destination} onChange={(e) => set('destination', e.target.value)} />
              </Field>
              <Field label="Duration" htmlFor="p-dur" hint="e.g. 4–7 days">
                <input className={inputBase} id="p-dur" value={form.duration} onChange={(e) => set('duration', e.target.value)} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Price" htmlFor="p-price" required>
                  <input id="p-price" type="number" min="0" step="0.01" className={inputBase} value={form.price} onChange={(e) => set('price', e.target.value)} dir="ltr" />
                </Field>
                <Field label="Currency" htmlFor="p-curr">
                  <select id="p-curr" className={inputBase} value={form.currency} onChange={(e) => set('currency', e.target.value)}>
                    <option>AED</option>
                    <option>USD</option>
                    <option>EUR</option>
                    <option>GBP</option>
                  </select>
                </Field>
              </div>
              <Field label="Capacity (max travelers)" htmlFor="p-cap" required>
                <input id="p-cap" type="number" min="1" className={inputBase} value={form.capacity} onChange={(e) => set('capacity', e.target.value)} dir="ltr" />
              </Field>
            </div>
            <div className="mt-5">
              <Field label="Full description" htmlFor="p-desc">
                <textarea id="p-desc" rows={5} className={inputBase} value={form.description} onChange={(e) => set('description', e.target.value)} dir="auto" />
              </Field>
            </div>
            <div className="mt-5 flex flex-wrap gap-6">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-navy-900">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-sand-300 text-brand-500"
                  checked={form.is_published}
                  onChange={(e) => set('is_published', e.target.checked)}
                />
                Published (visible to visitors)
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-navy-900">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-sand-300 text-brand-500"
                  checked={form.is_featured}
                  onChange={(e) => set('is_featured', e.target.checked)}
                />
                Featured
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-sand-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-navy-900">Services</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Field label="Included (one per line)" htmlFor="p-inc">
                <textarea id="p-inc" rows={4} className={inputBase} value={form.included_services_text} onChange={(e) => set('included_services_text', e.target.value)} />
              </Field>
              <Field label="Excluded (one per line)" htmlFor="p-exc">
                <textarea id="p-exc" rows={4} className={inputBase} value={form.excluded_services_text} onChange={(e) => set('excluded_services_text', e.target.value)} />
              </Field>
            </div>
            <div className="mt-5">
              <Field
                label="Itinerary (one line per day: Title - Description)"
                htmlFor="p-it"
                hint="e.g. Day 1 – Arrive in Dubai - City tour and welcome dinner"
              >
                <textarea id="p-it" rows={5} className={inputBase} value={form.itinerary_text} onChange={(e) => set('itinerary_text', e.target.value)} dir="auto" />
              </Field>
            </div>
          </section>

          <section className="rounded-2xl border border-sand-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-navy-900">Logistics</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Field label="Meeting point" htmlFor="p-meet">
                <input className={inputBase} id="p-meet" value={form.meeting_point} onChange={(e) => set('meeting_point', e.target.value)} />
              </Field>
              <Field label="Important notes" htmlFor="p-notes">
                <textarea id="p-notes" rows={2} className={inputBase} value={form.important_notes} onChange={(e) => set('important_notes', e.target.value)} dir="auto" />
              </Field>
            </div>
          </section>

          <section className="rounded-2xl border border-sand-200 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-navy-900">Photos</h2>
            <div className="mt-4">
              <p className="mb-1.5 block text-sm font-semibold text-navy-900">Cover photo</p>
              <div className="flex flex-wrap items-start gap-4">
                {preview ? (
                  <img src={preview} alt="Cover preview" className="h-32 w-48 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-32 w-48 items-center justify-center rounded-xl border border-dashed border-sand-300 text-xs text-ink-500">
                    No cover photo
                  </div>
                )}
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-sand-300 px-4 py-2 text-sm font-semibold text-navy-800 hover:bg-sand-100">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {uploading ? 'Uploading…' : 'Upload cover'}
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleCoverUpload} />
                </label>
                {form.cover_image_url && (
                  <button
                    type="button"
                    onClick={() => {
                      set('cover_image_url', '')
                      setPreview(null)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove
                  </button>
                )}
              </div>
            </div>

            <div className="mt-6">
              <p className="mb-1.5 block text-sm font-semibold text-navy-900">Gallery</p>
              <div className="flex flex-wrap items-start gap-3">
                {(form.gallery_image_urls || []).map((url, i) => (
                  <div key={i} className="group relative">
                    <img src={url} alt={`Gallery ${i + 1}`} className="h-24 w-32 rounded-xl object-cover" />
                    <button
                      type="button"
                      onClick={() => removeGallery(i)}
                      aria-label="Remove image"
                      className="absolute -end-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                ))}
                <label className="inline-flex h-24 w-32 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-sand-300 text-sm font-semibold text-ink-600 hover:bg-sand-100">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {uploading ? 'Uploading…' : 'Add'}
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple className="hidden" onChange={handleGalleryUpload} />
                </label>
              </div>
            </div>
          </section>

          <div className="flex items-center gap-3 pb-8">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-brand-500 px-8 py-3 text-sm font-bold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? 'Saving…' : isNew ? 'Create package' : 'Save changes'}
            </button>
            <Link to="/admin/packages" className="rounded-full border border-sand-300 px-6 py-3 text-sm font-semibold text-navy-800 hover:bg-sand-100">
              Cancel
            </Link>
          </div>
        </form>
      )}
    </AdminLayout>
  )
}