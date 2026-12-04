import { randomUUID } from 'crypto';
import { NextResponse } from 'next/server';
import { verifyToken } from '../../../lib/auth';

const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};
// Leave room for multipart overhead under Vercel's serverless request-body limit.
const MAX_FILE_SIZE = 4 * 1024 * 1024;

function isElevatedSupabaseKey(key: string) {
  if (key.startsWith('sb_secret_')) return true;
  if (key.startsWith('sb_publishable_')) return false;
  try {
    const payload = JSON.parse(Buffer.from(key.split('.')[1] || '', 'base64url').toString('utf8'));
    return payload.role === 'service_role';
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    let user: { isAdmin?: boolean } | null = null;
    try { user = token ? verifyToken(token) as { isAdmin?: boolean } : null; } catch { user = null; }
    if (!user?.isAdmin) return NextResponse.json({ error: 'Administrator access required.' }, { status: 401 });

    const form = await request.formData();
    const file = form.get('file');
    if (!file || typeof (file as File).arrayBuffer !== 'function') {
      return NextResponse.json({ error: 'Choose an image to upload.' }, { status: 400 });
    }
    const image = file as File;
    const extension = IMAGE_TYPES[image.type];
    if (!extension) return NextResponse.json({ error: 'Use a JPG, PNG, WebP, or AVIF image.' }, { status: 415 });
    if (image.size <= 0 || image.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'Each image must be 4 MB or smaller. Resize large photos and try again.' }, { status: 413 });
    }

    const supabaseUrl = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/$/, '');
    const secretKey = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
    if (!supabaseUrl || !secretKey) {
      return NextResponse.json({ error: 'Product image storage is not configured. Add the server-side Supabase secret key.' }, { status: 503 });
    }
    if (!isElevatedSupabaseKey(secretKey)) {
      return NextResponse.json({ error: 'Storage uploads require a Supabase sb_secret_ key or legacy service_role key. A publishable/anon key cannot upload files.' }, { status: 503 });
    }

    const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'product-images';
    const objectPath = `products/${randomUUID()}.${extension}`;
    const upload = await fetch(`${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${objectPath}`, {
      method: 'POST',
      headers: {
        apikey: secretKey,
        // New sb_secret keys are opaque API keys, not JWTs. Only legacy service_role keys belong in Bearer.
        ...(secretKey.startsWith('eyJ') ? { Authorization: `Bearer ${secretKey}` } : {}),
        'Content-Type': image.type,
        'x-upsert': 'false',
      },
      body: await image.arrayBuffer(),
      cache: 'no-store',
    });
    if (!upload.ok) {
      const details = await upload.json().catch(() => ({}));
      console.error('Supabase Storage upload failed:', upload.status, details.message || details.error || 'Unknown storage error');
      const storageMessage = details.message || details.error || '';
      if (/row.level security/i.test(storageMessage)) {
        return NextResponse.json({ error: 'Supabase Storage rejected this upload. Check that Vercel SUPABASE_SECRET_KEY is the project sb_secret_ key (not the publishable key), then redeploy.' }, { status: 502 });
      }
      return NextResponse.json({ error: storageMessage || 'Image upload failed. Check the Supabase Storage bucket and permissions.' }, { status: 502 });
    }

    const url = `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${objectPath}`;
    return NextResponse.json({ url });
  } catch (error) {
    console.error('Image upload failed:', error);
    return NextResponse.json({ error: 'Image upload failed. Please try again.' }, { status: 500 });
  }
}
