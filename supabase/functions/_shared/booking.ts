// Shared booking validation & price helpers for Edge Functions.
import { randomToken } from './auth.ts';

export function normalizeTravelDate(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const d = new Date(raw + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return null;
  // Must be a real calendar date (avoid "2025-02-31" rolling over).
  const [y, m, day] = (raw as string).split('-').map(Number);
  if (!y || !m || !day) return null;
  const check = new Date(y, m - 1, day);
  if (check.getFullYear() !== y || check.getMonth() !== m - 1 || check.getDate() !== day) {
    return null;
  }
  return `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function isPastDate(dateStr: string, now = new Date()): boolean {
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`);
  return date < today;
}

export async function getPublishedPackage(db, packageId: string) {
  const { data, error: qErr } = await db
    .from('packages')
    .select('*')
    .eq('id', packageId)
    .eq('is_published', true)
    .maybeSingle();
  if (qErr) {
    console.error('[booking] package query error', qErr);
    return null;
  }
  return data ?? null;
}

// Booking reference in a friendly, unique format: OB-XXXXXX
export function bookingReference(): string {
  return `OB-${randomToken(4).toUpperCase()}`;
}

// Reserve capacity atomically (server-side concurrency-safe).
// Uses a single UPDATE ... WHERE capacity_remaining check via a helper column
// would be ideal; here we do a lock on the package row to prevent races.
export async function reserveCapacity(
  db,
  packageId: string,
  travelers: number,
): Promise<{ ok: boolean; error?: string }> {
  // Serialize on the package row so two concurrent bookings can't oversell.
  const { data, error: lockErr } = await db.rpc('reserve_package_capacity', {
    p_package_id: packageId,
    p_travelers: travelers,
  });
  if (lockErr) {
    console.error('[booking] reserve_capacity rpc error', lockErr);
    return { ok: false, error: 'Could not reserve capacity. Please try again.' };
  }
  if (!data?.ok) {
    return { ok: false, error: data?.message ?? 'This package no longer has enough seats.' };
  }
  return { ok: true };
}

// Compute price server-side from the DB price. Never trusts the browser.
export function computeTotal(price: number, travelers: number): number {
  const untaxed = price * travelers;
  // Round to 2 decimals to avoid floating point drift.
  return Math.round(untaxed * 100) / 100;
}

export function sanitizeFields(payload: Record<string, unknown>) {
  const name = (payload.customer_name ?? '').toString().trim();
  const email = (payload.customer_email ?? '').toString().trim().toLowerCase();
  const phone = (payload.customer_phone ?? '').toString().trim();
  const travelers = Number(payload.travelers_count);
  const feesNote = (payload.customer_notes ?? '').toString().trim();
  const agreed = payload.terms_accepted === true;
  const privacy = payload.privacy_accepted === true;
  return { name, email, phone, travelers, feesNote, agreed, privacy };
}

export function validEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}