import { randomBytes } from 'crypto';
import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { comparePassword, hashPassword, signToken } from '../../../lib/auth';
import { getSupabaseUser, isInvalidSupabaseCredentials, migrateLegacyUserToSupabase, signInWithSupabase, signUpWithSupabase, verifySignupEmail } from '../../../lib/supabase-auth';

function configuredEmails(name: string) {
  return (process.env[name] || '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean);
}

async function createAppSession(authUser: { id: string; email?: string; user_metadata?: { full_name?: string; name?: string } }) {
  const email = authUser.email?.trim().toLowerCase();
  if (!email) throw new Error('Your Supabase account does not have an email address.');
  const superuser = configuredEmails('SUPERUSER_EMAILS').includes(email);
  const administrator = superuser || configuredEmails('ADMIN_EMAILS').includes(email);
  const existing = await prisma.user.findUnique({ where: { email } });
  const user = existing
    ? await prisma.user.update({ where: { id: existing.id }, data: { isAdmin: administrator || existing.isAdmin, name: authUser.user_metadata?.full_name || existing.name } })
    : await prisma.user.create({
        data: {
          email,
          name: authUser.user_metadata?.full_name || authUser.user_metadata?.name || null,
          // Prisma's legacy schema requires a password; Supabase remains the sole password verifier.
          password: hashPassword(randomBytes(32).toString('hex')),
          isAdmin: administrator,
        },
      });

  const sessionUser = { id: user.id, email: user.email, name: user.name, isAdmin: user.isAdmin, isSuperuser: superuser };
  return { user: sessionUser, token: signToken(sessionUser) };
}

function errorResponse(error: unknown) {
  const message = error instanceof Error ? error.message : 'Authentication failed.';
  const status = (error as { status?: number } | null)?.status;
  if (/not configured/i.test(message)) return NextResponse.json({ error: message }, { status: 503 });
  if (/invalid login credentials|email not confirmed|invalid.*credentials|user not found/i.test(message)) {
    return NextResponse.json({ error: /confirmed/i.test(message) ? 'Please verify your email before signing in.' : 'Email or password is incorrect.' }, { status: 401 });
  }
  if (status === 429) return NextResponse.json({ error: 'Too many attempts. Please wait and try again.' }, { status: 429 });
  console.error('Authentication error:', message);
  if (!status || status >= 500) return NextResponse.json({ error: 'Authentication is temporarily unavailable. Please try again.' }, { status: 503 });
  return NextResponse.json({ error: message || 'Authentication failed.' }, { status });
}

export async function POST(request: Request) {
  const action = new URL(request.url).searchParams.get('action');
  try {
    const body = await request.json();

    if (action === 'register') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      if (!email || !password || !name) return NextResponse.json({ error: 'Name, email, and password are required.' }, { status: 400 });
      if (password.length < 8) return NextResponse.json({ error: 'Use a password with at least 8 characters.' }, { status: 400 });
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || new URL(request.url).origin;
      const session = await signUpWithSupabase(email, password, name, `${baseUrl.replace(/\/$/, '')}/auth/confirm`);
      if (session.access_token) {
        return NextResponse.json({ error: 'Email confirmation must be enabled in Supabase before accounts can be created.' }, { status: 503 });
      }
      return NextResponse.json({ verificationRequired: true, message: 'Check your inbox for a link to verify your email address.' }, { status: 201 });
    }

    if (action === 'login') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      if (!email || !password) return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
      let session;
      try {
        session = await signInWithSupabase(email, password);
      } catch (error) {
        if (!isInvalidSupabaseCredentials(error)) throw error;
        const legacyUser = await prisma.user.findUnique({ where: { email } });
        if (!legacyUser || !comparePassword(password, legacyUser.password)) throw error;
        await migrateLegacyUserToSupabase(email, password, legacyUser.name);
        return NextResponse.json({ verificationRequired: true, message: 'We sent a verification link to your email. Confirm it to finish securing your account, then sign in again.' });
      }
      if (!session.user?.email || !session.user.email_confirmed_at) {
        return NextResponse.json({ error: 'Please verify your email before signing in.' }, { status: 401 });
      }
      return NextResponse.json(await createAppSession(session.user));
    }

    if (action === 'complete') {
      let supabaseUser;
      if (typeof body.accessToken === 'string' && body.accessToken) {
        supabaseUser = await getSupabaseUser(body.accessToken);
      } else if (typeof body.tokenHash === 'string' && typeof body.type === 'string') {
        const session = await verifySignupEmail(body.tokenHash, body.type);
        if (!session.access_token || !session.user) return NextResponse.json({ error: 'The verification link is invalid or has expired. Request a new one and try again.' }, { status: 400 });
        supabaseUser = session.user;
      } else {
        return NextResponse.json({ error: 'Verification details are missing.' }, { status: 400 });
      }
      if (!supabaseUser.email_confirmed_at) return NextResponse.json({ error: 'Supabase did not confirm this email address.' }, { status: 401 });
      return NextResponse.json(await createAppSession(supabaseUser));
    }

    return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
  } catch (error) {
    return errorResponse(error);
  }
}
