"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Loader2, AlertCircle } from "lucide-react";

function AdminLoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/admin";
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || "Unable to sign in");
        setLoading(false);
        return;
      }
      router.push(next);
      router.refresh();
    } catch {
      setError("Unable to sign in");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl border border-[#EBEBEB] shadow-sm p-8">
      <div className="w-12 h-12 rounded-2xl bg-[#222222] text-white flex items-center justify-center mb-5">
        <Lock className="w-5 h-5" />
      </div>
      <h1 className="text-xl font-semibold text-[#222222]">Admin access</h1>
      <p className="text-xs text-[#717171] mt-2 leading-relaxed">
        This area is for authorized administrators only. Sign in to manage website content.
      </p>

      {error && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="block text-[11px] font-medium text-[#717171] mb-1">Admin password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full rounded-xl border border-[#EBEBEB] px-3.5 py-3 text-sm focus:border-[#222222] focus:outline-none"
            placeholder="Enter admin password"
            autoComplete="current-password"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#222222] hover:bg-black text-white text-sm font-semibold py-3 transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="mt-4 text-[10px] text-[#B0B0B0] leading-relaxed">
        Configure <code className="font-mono">ADMIN_PASSWORD</code> in your server environment. Passwords are never exposed to the browser.
      </p>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-[#F7F7F7] flex items-center justify-center px-4 pt-20 pb-12">
      <Suspense fallback={<div className="text-sm text-[#717171]">Loading…</div>}>
        <AdminLoginForm />
      </Suspense>
    </div>
  );
}
