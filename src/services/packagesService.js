import { supabase, isSupabaseConfigured } from '../lib/supabase.js'
import { PACKAGES as DEMO_PACKAGES } from '../data/packages.js'

// Package service. Reads published packages from Supabase when configured;
// otherwise returns the static demo cards (clearly demo, price-less) so the
// section still renders during local preview without a backend.

export function isLive() {
  return isSupabaseConfigured
}

export async function listPublishedPackages() {
  if (!isSupabaseConfigured) return demoPackages()
  const { data, error } = await supabase
    .from('packages')
    .select('*')
    .eq('is_published', true)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
  if (error) throw new Error('Could not load packages. Please try again.')
  return (data ?? []).map(mapPackage)
}

export async function getPackageBySlug(slug) {
  if (!isSupabaseConfigured) {
    return demoPackages().find((p) => p.slug === slug) ?? null
  }
  const { data, error } = await supabase
    .from('packages')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()
  if (error) throw new Error('Could not load the package.')
  return data ? mapPackage(data) : null
}

export async function getPackageById(id) {
  if (!isSupabaseConfigured) return null
  const { data, error } = await supabase
    .from('packages')
    .select('*')
    .eq('id', id)
    .eq('is_published', true)
    .maybeSingle()
  if (error) throw new Error('Could not load the package.')
  return data ? mapPackage(data) : null
}

function mapPackage(p) {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    description: p.description,
    destination: p.destination,
    duration: p.duration,
    price: Number(p.price),
    currency: p.currency || 'AED',
    capacity: p.capacity,
    included: p.included_services ?? [],
    excluded: p.excluded_services ?? [],
    itinerary: p.itinerary ?? [],
    meetingPoint: p.meeting_point,
    notes: p.important_notes,
    cover: p.cover_image_url,
    gallery: p.gallery_image_urls ?? [],
    featured: p.is_featured,
    demo: p.is_demo === true,
    updatedAt: p.updated_at,
  }
}

function demoPackages() {
  return DEMO_PACKAGES.map((p) => ({
    id: null,
    slug: p.id,
    title: p.id, // fallback: resolved from translations on the card
    summary: '',
    description: '',
    destination: p.destinationId ?? '',
    duration: '',
    price: null,
    currency: 'AED',
    capacity: 10,
    included: [],
    excluded: [],
    itinerary: [],
    meetingPoint: '',
    notes: '',
    cover: p.image,
    gallery: [p.image],
    featured: false,
    demo: true,
    updatedAt: null,
  }))
}

export const formatPrice = (price, currency = 'AED') => {
  if (price == null) return null
  const symbol = marketSymbol(currency)
  return `${symbol}${Number(price).toLocaleString('en-US', { maximumFractionDigits: 2 })}`
}

function marketSymbol(currency) {
  const symbols = { AED: 'AED ', USD: '$', EUR: '€', GBP: '£' }
  return symbols[currency] ?? `${currency} `
}