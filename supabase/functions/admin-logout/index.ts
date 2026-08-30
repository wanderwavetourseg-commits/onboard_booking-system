// Admin logout — deletes the session server-side (and clears the cookie).
import {
  adminClient,
  getSessionToken,
  hashToken,
} from '../_shared/auth.ts';
import { error, handleCors, json } from '../_shared/config.ts';

const COOKIE_NAME = 'onboard_admin_session';

Deno.serve(async (req: Request) => {
  const pre = handleCors(req);
  if (pre) return pre;
  if (req.method !== 'POST') return error('Method not allowed', 405);

  const token = getSessionToken(req);
  if (token && token.length >= 32) {
    const tokenHash = await hashToken(token);
    const db = adminClient();
    await db.from('admin_sessions').delete().eq('session_token_hash', tokenHash);
  }

  const clearCookie =
    `${COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Strict` +
    (Deno.env.get('APP_URL')?.startsWith('https://') ?? true ? '; Secure' : '');

  return json({ ok: true }, 200, { 'Set-Cookie': clearCookie });
});