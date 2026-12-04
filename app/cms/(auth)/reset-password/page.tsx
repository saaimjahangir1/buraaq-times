"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import { KeyRound, Loader2, CheckCircle2 } from "lucide-react";

function ResetPasswordInner() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/cms/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Reset failed");
      setDone(true);
      setTimeout(() => router.push("/cms/login"), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-strong rounded-[1.75rem] p-7 sm:p-9">
      <Link href="/" aria-label="Buraaq Times home" className="focus-ring mb-6 inline-block rounded lg:hidden">
        <BrandMark tone="ink" idle={false} className="aspect-[423/125] h-11 text-white" />
      </Link>
      <p className="font-display text-sm font-bold text-gold">Account</p>
      <h1 className="headline mt-1.5 text-[1.9rem] leading-tight text-white">Set a new password</h1>

      {done ? (
        <div className="mt-6 text-center">
          <CheckCircle2 size={28} className="mx-auto text-signal" />
          <p className="mt-3 text-sm text-white/60">Password updated — redirecting to sign in...</p>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-white/75">
              New password <span className="text-white/30">(min 8 characters)</span>
            </label>
            <input
              required
              minLength={8}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-[0.95rem] text-white outline-none transition placeholder:text-white/30 focus:border-gold focus:ring-2 focus:ring-gold/25"
            />
          </div>
          {error && <p className="rounded-xl bg-[#FF4D5E]/10 px-3.5 py-2.5 text-sm text-[#FF8A95]">{error}</p>}
          <button
            type="submit"
            disabled={loading || !token}
            className="lg-droplet focus-ring flex w-full items-center justify-center gap-2 rounded-full bg-signal py-3.5 text-sm font-bold text-onsignal transition hover:brightness-105 disabled:opacity-60"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />}
            Update password
          </button>
          {!token && <p className="text-center text-xs text-red-400">Missing reset token in URL.</p>}
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordInner />
    </Suspense>
  );
}
