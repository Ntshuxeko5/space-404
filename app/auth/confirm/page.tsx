'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUserStore } from '../../store/user';

export default function ConfirmEmailPage() {
  const router = useRouter();
  const setUser = useUserStore((state) => state.setUser);
  const [message, setMessage] = useState('Verifying your email address…');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function completeVerification() {
      try {
        const url = new URL(window.location.href);
        const hash = new URLSearchParams(url.hash.replace(/^#/, ''));
        const tokenHash = url.searchParams.get('token_hash');
        const type = url.searchParams.get('type') || 'signup';
        const accessToken = hash.get('access_token');
        const payload = tokenHash ? { tokenHash, type } : accessToken ? { accessToken } : null;
        if (!payload) throw new Error('This verification link is incomplete. Request a new email and try again.');

        const response = await fetch('/api/auth?action=complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const result = await response.json();
        if (!response.ok || !result.token || !result.user) throw new Error(result.error || 'This verification link has expired. Request a new one and try again.');
        if (cancelled) return;
        setUser(result.user, result.token);
        router.replace(result.user.isAdmin ? '/admin/dashboard' : '/account');
      } catch (error) {
        if (!cancelled) {
          setFailed(true);
          setMessage(error instanceof Error ? error.message : 'Email verification failed.');
        }
      }
    }
    completeVerification();
    return () => { cancelled = true; };
  }, [router, setUser]);

  return (
    <div className="mx-auto max-w-lg px-4 py-32 text-center">
      <div className="border border-luxury-brown/10 bg-white p-10 shadow-xl">
        <h1 className="mb-5 font-serif text-3xl uppercase tracking-[0.16em] text-luxury-brown">{failed ? 'Verification incomplete' : 'Confirming your email'}</h1>
        <p role={failed ? 'alert' : 'status'} className="text-sm leading-6 text-luxury-brown/70">{message}</p>
        {failed && <Link href="/login" className="mt-8 inline-block bg-luxury-brown px-8 py-4 text-xs font-bold uppercase tracking-widest text-white hover:bg-luxury-red">Return to sign in</Link>}
      </div>
    </div>
  );
}
