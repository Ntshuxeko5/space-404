"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useUserStore } from "../store/user";
import { UserIcon, LockClosedIcon } from "@heroicons/react/24/outline";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const router = useRouter();
  const setUser = useUserStore((state) => state.setUser);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth?action=login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.verificationRequired) {
        setNotice(data.message || "Check your email to verify your account.");
        return;
      }
      if (res.ok && data.token) {
        setUser(data.user, data.token);
        if (data.user.isAdmin) {
          router.push("/admin/dashboard");
        } else {
          router.push("/products");
        }
      } else {
        setError(data.error || "Login failed");
      }
    } catch {
      setError("An error occurred during authentication");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-32">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif text-luxury-brown mb-4 uppercase tracking-[0.2em]">
          Welcome back
        </h1>
        <p className="text-[10px] uppercase tracking-[0.3em] text-luxury-brown/50">
          Sign in to your SPACE 404 account
        </p>
      </div>

      <div className="border border-white/10 bg-black p-10 shadow-2xl shadow-black/20">
        {notice && (
          <div
            role="status"
            className="mb-6 border border-green-300/30 bg-green-400/10 p-4 text-center text-xs text-green-100"
          >
            {notice}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="mb-3 block text-[9px] font-bold uppercase tracking-[0.2em] text-white">
              Email Identity
            </label>
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-shadow-white" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full border border-white/20 bg-black p-4 pl-12 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus:border-luxury-red"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-3 block text-[9px] font-bold uppercase tracking-[0.2em] text-white">
              Access Protocol (Password)
            </label>
            <div className="relative">
              <LockClosedIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-shadow-white" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Enter your password"
                className="w-full border border-white/20 bg-black p-4 pl-12 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus:border-luxury-red"
                required
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="border border-red-300/30 bg-red-400/10 p-4"
            >
              <p className="text-center text-[10px] uppercase tracking-widest text-red-200">
                {error}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-luxury-brown py-5 text-[10px] font-bold uppercase tracking-[0.3em] text-shadow-white shadow-xl shadow-black/20 transition-all duration-300 hover:bg-luxury-red disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Authorize Access"}
          </button>
        </form>

        <div className="mt-12 border-t border-white/10 pt-10 text-center">
          <p className="mb-4 text-[10px] uppercase tracking-widest text-shadow-white">
            New to the vault?
          </p>
          <Link
            href="/register"
            className="text-red-300 font-bold uppercase tracking-widest text-[10px] hover:underline"
          >
            Create Identity
          </Link>
        </div>
      </div>
    </div>
  );
}
