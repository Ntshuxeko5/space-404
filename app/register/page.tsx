"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  UserIcon,
  LockClosedIcon,
  IdentificationIcon,
} from "@heroicons/react/24/outline";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth?action=register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (res.ok && data.verificationRequired) {
        setVerificationSent(true);
      } else {
        setError(data.error || "Registration failed");
      }
    } catch {
      setError("An error occurred during identity creation");
    } finally {
      setLoading(false);
    }
  };

  if (verificationSent) {
    return (
      <div className="mx-auto max-w-md px-4 py-32">
        <div className="border border-white/10 bg-black p-10 text-center text-white shadow-2xl shadow-black/20">
          <h1 className="mb-5 font-serif text-3xl uppercase tracking-[0.16em] text-luxury-cream">
            Check your inbox
          </h1>
          <p className="text-sm leading-6 text-luxury-cream/75">
            We sent a verification link to{" "}
            <strong className="break-all text-white">{email.trim()}</strong>.
            Confirm your email to finish creating your account.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-block bg-luxury-brown px-8 py-4 text-xs font-bold uppercase tracking-widest text-white hover:bg-luxury-red"
          >
            Return to sign in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-32">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-serif text-luxury-brown mb-4 uppercase tracking-[0.2em]">
          New Identity
        </h1>
        <p className="text-[10px] uppercase tracking-[0.3em] text-luxury-brown/40">
          Join the exclusive SPACE 404 ecosystem
        </p>
      </div>

      <div className="border border-white/10 bg-black p-10 shadow-2xl shadow-black/20">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="mb-3 block text-[9px] font-bold uppercase tracking-[0.2em] text-white">
              Full Name
            </label>
            <div className="relative">
              <IdentificationIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-shadow-white" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                placeholder="John Doe"
                className="w-full border border-white/20 bg-black p-4 pl-12 text-sm text-white outline-none transition-colors placeholder:text-white/40 focus:border-luxury-red"
                required
              />
            </div>
          </div>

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
              Secure Protocol (Password)
            </label>
            <div className="relative">
              <LockClosedIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-shadow-white" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                autoComplete="new-password"
                placeholder="At least 8 characters"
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
            className="w-full bg-luxury-brown py-5 text-[10px] font-bold uppercase tracking-[0.3em] text-white shadow-xl shadow-black/20 transition-all duration-300 hover:bg-luxury-red disabled:opacity-50"
          >
            {loading ? "Sending verification..." : "Create account"}
          </button>
        </form>

        <div className="mt-12 border-t border-white/10 pt-10 text-center">
          <p className="mb-4 text-[10px] uppercase tracking-widest text-white">
            Already established?
          </p>
          <Link
            href="/login"
            className="text-red-300 font-bold uppercase tracking-widest text-[10px] hover:underline"
          >
            Authorize Access
          </Link>
        </div>
      </div>
    </div>
  );
}
