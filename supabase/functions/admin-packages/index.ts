// admin-packages — full CRUD for packages. Every request is admin-gated via
// requireAdmin() (validates the server-side admin session). Runs only server-side.
import { adminClient, requireAdmin } from '../_shared/auth.ts';
import { error, handleCors, json, readJson } from '../_shared/config.ts';

const ALLOWED = [
  'title', 'slug', 'summary', 'description', 'destination', 'duration',
  'price', 'currency', 'capacity', 'included_services', 'excluded_services',
  'itinerary', 'meeting_point', 'important_notes', 'cover_image_url',
  'gallery_image_urls', 'is_published', 'is_featured',
];

function pickAllowed(body: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of ALLOWED) {
    if (k in body) out[k] = body[k];
  }
  return out;
}

function validateSlug(slug: unknown): string | null {
  if (typeof slug !== 'string') return null;
  const s = slug.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-_]/g, '');
  return s.length >= 2 ? s : null;
}

Deno.serve(async (req: Request) => {
  const pre = handleCors(req);
  if (pre) return pre;

  if (!(await requireAdmin(req))) return error('Unauthorized', 401);

  const db = adminClient();
  const url = new URL(req.url);
  const method = req.method;
  // Edge Function req.url.pathname is /<fn-name>[/<id>] (Supabase strips the
  // /functions/v1/ prefix). Drop the leading function name to get the id.
  const id = url.pathname.split('/').filter(Boolean).slice(1).join('/') ?? '';

  // ---- LIST ----
  if (method === 'GET' && !id) {
    const { data, error: qErr } = await db
      .from('packages')
      .select('*')
      .order('created_at', { ascending: false });
    if (qErr) return error('Failed to load packages.', 500);
    return json({ ok: true, packages: data });
  }

  // ---- GET ONE (for edit form) ----
  if (method === 'GET' && id) {
    const { data, error: qErr } = await db.from('packages').select('*').eq('id', id).maybeSingle();
    if (qErr || !data) return error('Package not found.', 404);
    return json({ ok: true, package: data });
  }

  const body = (await readJson(req)) ?? {};

  // ---- CREATE ----
  if (method === 'POST' && !id) {
    const clean = pickAllowed(body);
    const slug = validateSlug(body.slug);
    if (!slug) return error('A valid slug is required.', 400);
    if (!clean.title || !clean.summary) return error('Title and summary are required.', 400);
    const price = Number(body.price);
    if (!Number.isFinite(price) || price < 0) return error('Invalid price.', 400);
    const capacity = Number(body.capacity);
    if (!Number.isInteger(capacity) || capacity < 1) return error('Invalid capacity.', 400);

    const { data, error: insErr } = await db
      .from('packages')
      .insert({ ...clean, slug, price, capacity, is_demo: body.is_demo === true })
      .select('*')
      .single();
    if (insErr) {
      if (insErr.message?.includes('duplicate')) return error('A package with this slug already exists.', 409);
      return error('Could not create the package.', 500);
    }
    return json({ ok: true, package: data }, 201);
  }

  // ---- UPDATE ----
  if (method === 'PUT' && id) {
    const { data: existing, error: exErr } = await db.from('packages').select('id,slug').eq('id', id).maybeSingle();
    if (exErr || !existing) return error('Package not found.', 404);
    const clean = pickAllowed(body);
    if ('slug' in body) {
      const slug = validateSlug(body.slug);
      if (!slug) return error('A valid slug is required.', 400);
      clean.slug = slug;
    }
    if ('price' in body) {
      const p = Number(body.price);
      if (!Number.isFinite(p) || p < 0) return error('Invalid price.', 400);
      clean.price = p;
    }
    if ('capacity' in body) {
      const c = Number(body.capacity);
      if (!Number.isInteger(c) || c < 1) return error('Invalid capacity.', 400);
      clean.capacity = c;
    }

    const { data, error: updErr } = await db.from('packages').update(clean).eq('id', id).select('*').single();
    if (updErr) return error('Could not update the package.', 500);
    return json({ ok: true, package: data });
  }

  // ---- DELETE ----
  if (method === 'DELETE' && id) {
    const { data: pkg } = await db.from('packages').select('cover_image_url, gallery_image_urls').eq('id', id).maybeSingle();
    const { error: delErr } = await db.from('packages').delete().eq('id', id);
    if (delErr) {
      if (delErr.message?.includes('foreign key') || delErr.message?.includes('bookings')) {
        return error('This package has bookings and cannot be deleted.', 409);
      }
      return error('Could not delete the package.', 500);
    }

    // Best-effort cleanup of orphaned storage files. Errors here are non-fatal.
    if (pkg) {
      const paths = [pkg.cover_image_url, ...(pkg.gallery_image_urls ?? [])].filter(Boolean) as string[];
      for (const p of paths) {
        const filePath = storagePathFromUrl(p);
        if (filePath) await db.storage.from('package-photos').remove([filePath]).catch(() => {});
      }
    }
    return json({ ok: true });
  }

  return error('Method not allowed', 405);
});

function storagePathFromUrl(url: string): string | null {
  // e.g. /storage/v1/object/public/package-photos/a/b.png -> a/b.png
  const m = url.match(/\/storage\/v1\/object\/public\/package-photos\/(.+)$/);
  return m ? m[1] : null;
}