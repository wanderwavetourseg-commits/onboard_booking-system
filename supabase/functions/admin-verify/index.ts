// Admin OTP verification. Requires a valid, unexpired, unused OTP code for the
// admin email, enforces a max attempt count, and on success creates a session,
// setting a secure HTTP-only cookie. Runs only on the server.
import {
  adminClient,
  hashCode,
  hashToken,
  isAdminEmail,
  randomToken,
  MAX_OTP_ATTEMPTS,
  SESSION_TTL_MS,
} from '../_shared/auth.ts';
import {
  error,
  handleCors,
  json,
  readJson,
} from '../_shared/config.ts';

const COOKIE_NAME = 'onboard_admin_session';
const SECURE = Deno.env.get('APP_URL')?.startsWith('https://') ?? true;

Deno.serve(async (req: Request) => {
  const pre = handleCors(req);
  if (pre) return pre;
  if (req.method !== 'POST') return error('Method not allowed', 405);

  const body = await readJson(req);
  const email = (body?.email ?? '').toString().trim().toLowerCase();
  const code = (body?.code ?? '').toString().trim();

  if (!isAdminEmail(email)) return error('Unauthorized', 401);
  if (!/^\d{6}$/.test(code)) return error('Verification code must be 6 digits.', 400);

  const db = adminClient();

  // Find the most recent OTP for this email.
  const { data, error: qErr } = await db
    .from('admin_otp_codes')
    .select('*')
    .eq('email', email)
    .order('created_at', { ascending: false })
    .limit(1);
  if (qErr) return error('Server error', 500);
  if (!data || data.length === 0) return error('No verification code found. Request a new one.', 400);

  const otp = data[0];
  if (otp.used_at) return error('This verification code has already been used.', 400);

  const now = Date.now();
  if (new Date(otp.expires_at).getTime() < now) {
    return error('This verification code has expired. Request a new one.', 400);
  }

  // Enforce attempt limit BEFORE comparing (count every logged attempt).
  const remaining = MAX_OTP_ATTEMPTS - otp.attempts;
  if (remaining <= 0) {
    return error('Too many incorrect attempts. Request a new code.', 429);
  }

  const candidate = await hashCode(code);
  const matches = candidate === otp.code_hash;

  // Record the attempt regardless of outcome.
  const { error: updErr } = await db
    .from('admin_otp_codes')
    .update({ attempts: otp.attempts + 1 })
    .eq('id', otp.id);
  if (updErr) return error('Server error', 500);

  if (!matches) {
    return error('Incorrect verification code.', 401);
  }

  // Success: mark used, create session.
  const { error: usedErr } = await db
    .from('admin_otp_codes')
    .update({ used_at: new Date().toISOString() })
    .eq('id', otp.id);
  if (usedErr) return error('Server error', 500);

  const token = randomToken();
  const tokenHash = await hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  const { error: sessErr } = await db.from('admin_sessions').insert({
    email,
    session_token_hash: tokenHash,
    expires_at: expiresAt.toISOString(),
  });
  if (sessErr) return error('Server error', 500);

  const cookie =
    `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}` +
    (SECURE ? '; Secure' : '') +
    `; Domain=${new URL(req.url).hostname}`;

  return json(
    { ok: true, email, expires_at: expiresAt.toISOString(), session_token: token },
    200,
    { 'Set-Cookie': cookie },
  );
});
