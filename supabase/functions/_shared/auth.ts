// Server-side admin authentication helpers.
// These run ONLY inside Supabase Edge Functions (Deno) using the service role
// key — never in the browser. Secret keys are read from Edge Function secrets.

import { createClient } from 'jsr:@supabase/supabase-js@2';

const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;

export function adminClient() {
  return createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
}

// ---- hashing helpers (Web Crypto) -----------------------------------------
async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashCode(code: string): Promise<string> {
  // Hash the 6-digit code so the raw OTP is never stored.
  return sha256Hex(`otp:${code}`);
}

export async function hashToken(token: string): Promise<string> {
  // Session tokens are random high-entropy strings, hashed at rest.
  return sha256Hex(`session:${token}`);
}

export function randomOtp(digits = 6): string {
  const buf = new Uint8Array(digits);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => (b % 10).toString()).join('').slice(0, digits);
}

export function randomToken(bytes = 32): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const isAdminEmail = (email: string): boolean =>
  email.trim().toLowerCase() === 'info@onboard-tours.com';

// ---- admin session auth ---------------------------------------------------
export const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12h

export function readCookie(req: Request, name: string): string | null {
  const raw = req.headers.get('cookie') ?? '';
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i > -1 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

export function getSessionToken(req: Request): string | null {
  const auth = req.headers.get('Authorization') ?? '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return readCookie(req, 'onboard_admin_session');
}

// Returns the authenticated admin email or null. No session survives TTL.
export async function requireAdmin(req: Request): Promise<string | null> {
  const token = getSessionToken(req);
  if (!token || token.length < 32) return null;
  const tokenHash = await hashToken(token);
  const db = adminClient();
  const { data, error } = await db
    .from('admin_sessions')
    .select('email, expires_at')
    .eq('session_token_hash', tokenHash)
    .maybeSingle();
  if (error || !data) return null;
  if (new Date(data.expires_at).getTime() < Date.now()) return null;
  // Only the designated admin email is authorized.
  if (!isAdminEmail(data.email)) return null;
  return data.email;
}

// ---- hashing helpers (Web Crypto) -----------------------------------------
export const OTP_TTL_MS = 1000 * 60 * 10; // 10 minutes
export const MAX_OTP_ATTEMPTS = 5;
export const OTP_RATE_WINDOW_MS = 1000 * 60 * 15; // 15 min
export const OTP_RATE_MAX = 5; // max requests per window

// ---- OTP & session limits -------------------------------------------------
