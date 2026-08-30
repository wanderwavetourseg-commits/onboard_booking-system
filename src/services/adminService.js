import { callFunction } from '../lib/functions.js'

export async function listPackages() {
  const res = await callFunction('admin-packages', { method: 'GET', admin: true })
  return res.packages ?? []
}

export async function getPackage(id) {
  const res = await callFunction(`admin-packages/${id}`, { method: 'GET', admin: true })
  return res.package
}

export async function createPackage(data) {
  const res = await callFunction('admin-packages', {
    method: 'POST',
    admin: true,
    body: data,
  })
  return res.package
}

export async function updatePackage(id, data) {
  const res = await callFunction(`admin-packages/${id}`, {
    method: 'PUT',
    admin: true,
    body: data,
  })
  return res.package
}

export async function deletePackage(id) {
  await callFunction(`admin-packages/${id}`, { method: 'DELETE', admin: true })
}

export async function listBookings(filters = {}) {
  const params = new URLSearchParams()
  if (filters.search) params.set('search', filters.search)
  if (filters.status) params.set('status', filters.status)
  if (filters.from) params.set('from', filters.from)
  if (filters.to) params.set('to', filters.to)
  const qs = params.toString()
  const res = await callFunction(`admin-bookings${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    admin: true,
  })
  return res.bookings ?? []
}

export async function getBooking(id) {
  const res = await callFunction(`admin-bookings/${id}`, { method: 'GET', admin: true })
  return res.booking
}

export async function cancelBooking(id) {
  await callFunction(`admin-bookings/${id}?action=cancel`, { method: 'POST', admin: true })
}

export async function refundBooking(id) {
  await callFunction(`admin-bookings/${id}?action=refund`, { method: 'POST', admin: true })
}

export async function uploadImage(file) {
  const fd = new FormData()
  fd.append('file', file)
  const res = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/upload-image`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${sessionStorage.getItem('onboard_admin_token') || ''}`,
      },
      body: fd,
    }
  )
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new Error(data?.error || 'Upload failed.')
  }
  const data = await res.json()
  return data.url
}