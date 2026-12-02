type SupabaseUser = {
  id: string;
  email?: string;
  email_confirmed_at?: string | null;
  user_metadata?: { full_name?: string; name?: string };
};

type SupabaseSession = {
  access_token?: string;
  user?: SupabaseUser;
};

function configuration() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Supabase Auth is not configured. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.');
  return { url: url.replace(/\/$/, ''), key };
}

function isNewApiKey(key: string) {
  return key.startsWith('sb_publishable_') || key.startsWith('sb_secret_');
}

async function request<T>(path: string, init: RequestInit = {}, accessToken?: string): Promise<T> {
  const { url, key } = configuration();
  const response = await fetch(`${url}/auth/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      ...((accessToken || !isNewApiKey(key)) ? { Authorization: `Bearer ${accessToken || key}` } : {}),
      'Content-Type': 'application/json',
      ...init.headers,
    },
    cache: 'no-store',
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = body.msg || body.message || body.error_description || body.error || 'Supabase authentication failed.';
    const error = new Error(message) as Error & { status?: number; code?: string };
    error.status = response.status;
    error.code = body.code;
    throw error;
  }
  return body as T;
}

export function signUpWithSupabase(email: string, password: string, name: string, redirectTo: string) {
  return request<SupabaseSession>(`signup?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: 'POST',
    body: JSON.stringify({ email, password, data: { full_name: name } }),
  });
}

export async function signInWithSupabase(email: string, password: string) {
  return request<SupabaseSession>('token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function verifySignupEmail(tokenHash: string, type: string) {
  return request<SupabaseSession>('verify', {
    method: 'POST',
    body: JSON.stringify({ token_hash: tokenHash, type }),
  });
}

export function getSupabaseUser(accessToken: string) {
  return request<SupabaseUser>('user', {}, accessToken);
}

export function isInvalidSupabaseCredentials(error: unknown) {
  return (error as { status?: number } | null)?.status === 400 && /invalid.*credentials|email not confirmed|invalid_grant/i.test(error instanceof Error ? error.message : '');
}

export async function migrateLegacyUserToSupabase(email: string, password: string, name: string | null) {
  const { url } = configuration();
  const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) throw new Error('Legacy account migration requires SUPABASE_SECRET_KEY.');

  const created = await fetch(`${url}/auth/v1/admin/users`, {
    method: 'POST',
    headers: {
      apikey: serviceKey,
      ...(!isNewApiKey(serviceKey) ? { Authorization: `Bearer ${serviceKey}` } : {}),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password, email_confirm: false, user_metadata: { full_name: name || '' } }),
    cache: 'no-store',
  });
  if (!created.ok) {
    const body = await created.json().catch(() => ({}));
    if (created.status === 422 && /already registered|already exists/i.test(body.msg || body.message || '')) {
      await resendSignupConfirmation(email);
      return;
    }
    const error = new Error(body.msg || body.message || 'Unable to migrate this account.') as Error & { status?: number };
    error.status = created.status;
    throw error;
  }

  await resendSignupConfirmation(email);
}

export async function resendSignupConfirmation(email: string) {
  const { url, key } = configuration();
  const resend = await fetch(`${url}/auth/v1/resend`, {
    method: 'POST',
    headers: { apikey: key, ...(!isNewApiKey(key) ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'signup', email }),
    cache: 'no-store',
  });
  if (!resend.ok) {
    const body = await resend.json().catch(() => ({}));
    const error = new Error(body.msg || body.message || 'The account was created, but its verification email could not be sent.') as Error & { status?: number };
    error.status = resend.status;
    throw error;
  }
}
