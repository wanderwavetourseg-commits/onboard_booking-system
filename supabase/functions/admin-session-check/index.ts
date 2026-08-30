// Session check — verifies the admin is authenticated and returns their email.
import { requireAdmin, SESSION_TTL_MS } from '../_shared/auth.ts';
import { error, handleCors, json } from '../_shared/config.ts';

Deno.serve(async (req: Request) => {
  const pre = handleCors(req);
  if (pre) return pre;
  if (req.method !== 'GET') return error('Method not allowed', 405);

  const email = await requireAdmin(req);
  if (!email) return error('Unauthorized', 401);

  return json({ ok: true, email, expires_in_ms: SESSION_TTL_MS });
});