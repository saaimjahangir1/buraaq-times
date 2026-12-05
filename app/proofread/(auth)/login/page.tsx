"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import TwoFactorLoginSetup from "@/components/cms/TwoFactorLoginSetup";
import { SpellCheck, Loader2, ShieldCheck } from "lucide-react";

export default function ProofreadLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tempToken, setTempToken] = useState<string | null>(null);
  const [setupToken, setSetupToken] = useState<string | null>(null);
  const [code, setCode] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/cms/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, remember, area: "desk" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      if (data.requires2FA) {
        setTempToken(data.tempToken);
        return;
      }
      if (data.requires2FASetup) {
        setSetupToken(data.setupToken);
        return;
      }
      router.push("/proofread");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const submit2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/cms/auth/login-2fa", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tempToken, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Incorrect code");
      router.push("/proofread");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Incorrect code");
    } finally {
      setLoading(false);
    }
  };

  if (setupToken) {
    return (
      <TwoFactorLoginSetup
        setupToken={setupToken}
        onDone={() => {
          router.push("/proofread");
          router.refresh();
        }}
        onBack={() => {
          setSetupToken(null);
          setError(null);
        }}
      />
    );
  }

  if (tempToken) {
    return (
      <div className="glass-strong rounded-[1.75rem] p-7 sm:p-9">
        <ShieldCheck size={28} className="text-signal" />
        <h1 className="headline mt-4 text-[1.75rem] leading-tight text-white">Two-factor code</h1>
        <p className="mt-2 text-sm text-white/50">
          Enter the 6-digit code from your authenticator app.
        </p>
        <form onSubmit={submit2fa} className="mt-6 space-y-4">
          <input
            required
            autoFocus
            inputMode="numeric"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="000000"
            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3.5 text-center font-mono text-xl tracking-[0.5em] text-white outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/25"
          />
          {error && <p className="rounded-xl bg-[#FF4D5E]/10 px-3.5 py-2.5 text-sm text-[#FF8A95]">{error}</p>}
          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="lg-droplet focus-ring flex w-full items-center justify-center gap-2 rounded-full bg-signal py-3.5 text-sm font-bold text-onsignal transition hover:brightness-105 disabled:opacity-60"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
            Verify
          </button>
          <button
            type="button"
            onClick={() => {
              setTempToken(null);
              setCode("");
              setError(null);
            }}
            className="focus-ring w-full text-center text-xs text-white/40 hover:text-white/70"
          >
            Back to sign in
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="glass-strong rounded-[1.75rem] p-7 sm:p-9">
      <Link href="/" aria-label="Buraaq Times home" className="focus-ring mb-6 inline-block rounded lg:hidden">
        <BrandMark tone="ink" idle={false} className="aspect-[423/125] h-11 text-white" />
      </Link>

      <p className="font-display text-sm font-bold text-gold">Proofreading desk</p>
      <h1 className="headline mt-1.5 text-[1.9rem] leading-tight text-white">Proofreader sign in</h1>
      <p className="mt-1 text-sm text-white/50">Review and approve news and articles before they go live.</p>
      <p className="mt-2 text-xs text-white/35">
        This signs you in to the proofreading desk only. If you also write, sign in to the CMS separately.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-white/75">Email</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-[0.95rem] text-white outline-none transition placeholder:text-white/30 focus:border-gold focus:ring-2 focus:ring-gold/25"
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="block text-sm font-medium text-white/75">Password</label>
            <Link href="/cms/forgot-password" className="text-xs text-signal hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-[0.95rem] text-white outline-none transition placeholder:text-white/30 focus:border-gold focus:ring-2 focus:ring-gold/25"
          />
        </div>

        <label className="flex items-start gap-2 text-xs text-white/50">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="mt-0.5 accent-signal"
          />
          <span>
            Remember me
            <span className="block text-[11px] text-white/35">
              Skip the authenticator code on this device for 7 days. Don&apos;t tick this on a shared computer.
            </span>
          </span>
        </label>

        {error && <p className="rounded-xl bg-[#FF4D5E]/10 px-3.5 py-2.5 text-sm text-[#FF8A95]">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="lg-droplet focus-ring flex w-full items-center justify-center gap-2 rounded-full bg-signal py-3.5 text-sm font-bold text-onsignal transition hover:brightness-105 disabled:opacity-60"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <SpellCheck size={16} />}
          Sign in
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-white/50">
        New proofreader?{" "}
        <Link href="/proofread/register" className="font-medium text-signal hover:underline">
          Request access
        </Link>
      </p>
    </div>
  );
}
