'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useUserStore } from '../../store/user';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const setUser = useUserStore((state) => state.setUser);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch('/api/auth?action=login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok && data.verificationRequired) {
        setNotice(data.message || 'Verify your email before signing in.');
        return;
      }
      if (!response.ok || !data.token) throw new Error(data.error || 'Sign in failed.');
      if (!data.user?.isAdmin) throw new Error('This account does not have administrator access.');
      setUser(data.user, data.token);
      router.push('/admin/dashboard');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-28">
      <div className="mb-10 text-center">
        <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-luxury-brown/60">SPACE 404 · CONTROL</p>
        <h1 className="font-serif text-3xl uppercase tracking-[0.16em] text-luxury-brown">Admin sign in</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6 border border-white/10 bg-black p-8 text-white shadow-xl shadow-black/20">
        <div>
          <label htmlFor="admin-email" className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-luxury-cream/75">Email</label>
          <input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@example.com" className="w-full border border-white/20 bg-black p-4 text-sm text-white outline-none placeholder:text-white/40 focus:border-luxury-red" />
        </div>
        <div>
          <label htmlFor="admin-password" className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-luxury-cream/75">Password</label>
          <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="w-full border border-white/20 bg-black p-4 text-sm text-white outline-none placeholder:text-white/40 focus:border-luxury-red" />
        </div>
        {error && <p role="alert" className="border border-red-300/30 bg-red-400/10 p-3 text-center text-xs text-red-200">{error}</p>}
        {notice && <p role="status" className="border border-green-300/30 bg-green-400/10 p-3 text-center text-xs text-green-100">{notice}</p>}
        <button type="submit" disabled={loading} className="w-full bg-luxury-brown py-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-luxury-red disabled:opacity-50">{loading ? 'Signing in…' : 'Sign in to admin'}</button>
        <p className="text-center text-xs text-luxury-cream/65">Administrator access is restricted to approved accounts.</p>
      </form>
      <p className="mt-6 text-center text-xs text-luxury-brown/70"><Link href="/login" className="underline hover:text-luxury-red">Return to customer sign in</Link></p>
    </div>
  );
}
