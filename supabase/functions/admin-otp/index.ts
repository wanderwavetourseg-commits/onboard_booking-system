// Admin OTP request — validates the admin email, rate-limits, stores a hash
// of the code, and emails it via Resend. Runs only on the server.
// @ts-ignore
import { Resend } from 'npm:resend@4';
import {
  adminClient,
  hashCode,
  isAdminEmail,
  randomOtp,
  OTP_TTL_MS,
  OTP_RATE_WINDOW_MS,
  OTP_RATE_MAX,
} from '../_shared/auth.ts';
import {
  error,
  handleCors,
  json,
  readJson,
} from '../_shared/config.ts';

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')!;
const RESEND_FROM = Deno.env.get('RESEND_FROM_EMAIL') ?? 'Onboard Tours <info@onboard-tours.com>';

Deno.serve(async (req: Request) => {
  const pre = handleCors(req);
  if (pre) return pre;
  if (req.method !== 'POST') return error('Method not allowed', 405);

  const body = await readJson(req);
  const email = (body?.email ?? '').toString().trim().toLowerCase();

  if (!isAdminEmail(email)) {
    // Do not reveal whether an account exists. Respond generically.
    await new Promise((r) => setTimeout(r, 600));
    return json({ ok: true, debug: 'no-op' });
  }

  const db = adminClient();

  // ---- rate limiting: max OTP_RATE_MAX requests per window per email ----
  const since = new Date(Date.now() - OTP_RATE_WINDOW_MS).toISOString();
  const { count, error: countErr } = await db
    .from('admin_otp_codes')
    .select('id', { count: 'exact', head: true })
    .eq('email', email)
    .gte('created_at', since);
  if (countErr) return error('Server error', 500);
  if ((count ?? 0) >= OTP_RATE_MAX) {
    return error('Too many requests. Please wait a few minutes and try again.', 429, { code: 'rate_limited' });
  }

  const code = randomOtp(6);
  const codeHash = await hashCode(code);
  const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString();

  const { error: insertErr } = await db.from('admin_otp_codes').insert({
    email,
    code_hash: codeHash,
    expires_at: expiresAt,
  });
  if (insertErr) {
    console.error('[admin-otp] insert error', insertErr);
    return error('Server error', 500);
  }

  // ---- send via Resend ----
  try {
    const resend = new Resend(RESEND_API_KEY);
    await resend.emails.send({
      from: RESEND_FROM,
      to: [email],
      subject: 'Your Onboard Tours admin verification code',
      html: otpEmailHtml(code),
    });
  } catch (err) {
    // Log technical detail server-side; do not leak it to the client.
    console.error('[admin-otp] resend error', err);
    return error('Could not send the verification code. Please try again.', 500);
  }

  return json({ ok: true });
});

function otpEmailHtml(code: string): string {
  const minutes = 10;
  return `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px">
    <div style="font-size:18px;font-weight:700;color:#E81046">Onboard Tours</div>
    <div style="margin-top:16px;color:#0E1B2E;line-height:1.5">
      <p>Use the verification code below to sign in to the admin dashboard.</p>
      <div style="margin:20px 0;padding:18px;background:#F7F5F1;border-radius:8px;font-size:32px;font-weight:700;letter-spacing:6px;text-align:center;color:#0E1B2E">${code}</div>
      <p style="color:#6b7280;font-size:14px">This code expires in ${minutes} minutes. Never share this code with anyone.</p>
      <p style="color:#6b7280;font-size:13px;margin-top:24px;border-top:1px solid #eee;padding-top:12px">Onboard Travel &amp; Tourism · Dubai, United Arab Emirates</p>
    </div>
  </div>`;
}
