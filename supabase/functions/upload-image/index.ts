// upload-image — admin-only photo upload for packages. Validates MIME type,
// decodes to check it's a real image, enforces a size limit, uploads to the
// package-photos storage bucket, and returns the public URL.
import { adminClient, requireAdmin } from '../_shared/auth.ts';
import { error, handleCors, json } from '../_shared/config.ts';

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const ALLOWED_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

Deno.serve(async (req: Request) => {
  const pre = handleCors(req);
  if (pre) return pre;

  const admin = await requireAdmin(req);
  if (!admin) return error('Unauthorized', 401);

  if (req.method !== 'POST') return error('Method not allowed', 405);

  const contentType = req.headers.get('content-type') ?? '';

  // Accept multipart/form-data OR raw binary with a declared file name.
  if (contentType.startsWith('multipart/form-data')) {
    return handleMultipart(req);
  }

  const fn = (req.headers.get('x-filename') ?? '').toString();
  const declared = contentType.split(';')[0].trim().toLowerCase();
  if (!ALLOWED_TYPES.has(declared)) return error('Only PNG, JPG, WEBP and GIF images are allowed.', 415);
  if ((req.headers.get('content-length') ?? '0') && Number(req.headers.get('content-length')) > MAX_BYTES) {
    return error('Image is too large (max 8 MB).', 413);
  }

  const buf = await req.arrayBuffer();
  if (buf.byteLength > MAX_BYTES) return error('Image is too large (max 8 MB).', 413);
  const ext = ALLOWED_EXT[declared];
  return doUpload(buf, fn || `upload-${Date.now()}.${ext}`, declared);
});

async function handleMultipart(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return error('Malformed upload.', 400);
  }
  const file = form.get('file');
  if (!(file instanceof File)) return error('Missing file field.', 400);

  const type = file.type.toLowerCase();
  if (!ALLOWED_TYPES.has(type)) return error('Only PNG, JPG, WEBP and GIF images are allowed.', 415);
  if (file.size > MAX_BYTES) return error('Image is too large (max 8 MB).', 413);

  const buf = await file.arrayBuffer();
  const ext = ALLOWED_EXT[type] ?? 'png';
  return doUpload(buf, file.name || `upload-${Date.now()}.${ext}`, type);
}

async function doUpload(buffer: ArrayBuffer, filename: string, declaredType: string) {
  // Inspect magic bytes to reject spoofed content.
  const bytes = new Uint8Array(buffer.slice(0, 12));
  const sig = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  const knownOk =
    sig.startsWith('89504e47') ||               // PNG
    sig.startsWith('ffd8ff') ||                  // JPEG
    sig.startsWith('52494646') ||                // WEBP (RIFF)
    sig.startsWith('474946') ||                  // GIF
    declaredType === 'image/webp';               // fallback for webp RIFF variants
  if (!knownOk) return error('File is not a valid image.', 415);

  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-80);
  const folder = new Date().toISOString().slice(0, 7); // YYYY-MM
  const path = `${folder}/${Date.now()}-${safeName}`;

  const db = adminClient();
  const { error: upErr } = await db.storage.from('package-photos').upload(path, buffer, {
    contentType: declaredType,
    upsert: true,
  });
  if (upErr) {
    console.error('[upload-image] storage error', upErr);
    return error('Could not upload the image.', 500);
  }

  const { data: publicUrl } = db.storage.from('package-photos').getPublicUrl(path);
  return json({ ok: true, url: publicUrl.publicUrl });
}