"use client";

import { useState } from "react";
import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import { UserPlus, Loader2, CheckCircle2 } from "lucide-react";

export default function ProofreadRegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [alsoWrite, setAlsoWrite] = useState<"" | "NEWS_EDITOR" | "ARTICLE_EDITOR">("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [devLink, setDevLink] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/proofread/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, password, bio, alsoWrite: alsoWrite || null }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
      setDevLink(data.devLink || null);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="glass-strong rounded-[1.75rem] p-7 text-center sm:p-9">
        <CheckCircle2 size={32} className="mx-auto text-signal" />
        <h1 className="headline mt-4 text-[1.5rem] leading-tight text-white">Account created</h1>
        <p className="mt-2 text-sm text-white/60">
          Check your email to verify your address. An admin also needs to approve your proofreader
          account — you&apos;ll get an email as soon as they do.
        </p>
        {devLink && (
          <p className="mt-4 rounded-xl bg-white/5 p-3 text-left text-xs text-white/50">
            <span className="font-semibold text-white/70">Dev mode (no SMTP configured):</span>{" "}
            <a href={devLink} className="break-all text-signal underline">
              {devLink}
            </a>
          </p>
        )}
        <Link
          href="/proofread/login"
          className="lg-droplet focus-ring mt-6 inline-block rounded-full bg-signal px-6 py-2.5 text-sm font-bold text-onsignal"
        >
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="glass-strong rounded-[1.75rem] p-7 sm:p-9">
      <Link href="/" aria-label="Buraaq Times home" className="focus-ring mb-6 inline-block rounded lg:hidden">
        <BrandMark tone="ink" idle={false} className="aspect-[423/125] h-11 text-white" />
      </Link>

      <p className="font-display text-sm font-bold text-gold">Proofreading desk</p>
      <h1 className="headline mt-1.5 text-[1.9rem] leading-tight text-white">Join as a proofreader</h1>
      <p className="mt-1 text-sm text-white/50">
        Proofreaders check news and articles before they go live. An admin approves every new account.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-white/75">Full name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-[0.95rem] text-white outline-none transition placeholder:text-white/30 focus:border-gold focus:ring-2 focus:ring-gold/25"
          />
        </div>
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
          <label className="mb-1.5 block text-sm font-medium text-white/75">
            Password <span className="text-white/30">(min 8 characters)</span>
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
        <div>
          <label className="mb-1.5 block text-sm font-medium text-white/75">
            About you <span className="text-white/30">(optional — your editing or language background)</span>
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-[0.95rem] text-white outline-none transition placeholder:text-white/30 focus:border-gold focus:ring-2 focus:ring-gold/25"
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium text-white/75">
            Also write for Buraaq Times? <span className="text-white/30">(optional)</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {([
              ["", "Just proofread"],
              ["NEWS_EDITOR", "+ Write news"],
              ["ARTICLE_EDITOR", "+ Write articles"],
            ] as const).map(([value, label]) => (
              <button
                type="button"
                key={value || "none"}
                onClick={() => setAlsoWrite(value)}
                aria-pressed={alsoWrite === value}
                className={`focus-ring rounded-xl border px-2 py-2.5 text-xs font-medium transition ${
                  alsoWrite === value ? "border-signal bg-signal/20 text-white" : "border-white/10 bg-white/5 text-white/60"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {alsoWrite && (
            <p className="mt-2 text-xs text-white/40">
              Same email and password for both: sign in to the CMS to write, and here to proofread.
            </p>
          )}
        </div>

        {error && <p className="rounded-xl bg-[#FF4D5E]/10 px-3.5 py-2.5 text-sm text-[#FF8A95]">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="lg-droplet focus-ring flex w-full items-center justify-center gap-2 rounded-full bg-signal py-3.5 text-sm font-bold text-onsignal transition hover:brightness-105 disabled:opacity-60"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
          Request access
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-white/50">
        Already have an account?{" "}
        <Link href="/proofread/login" className="font-medium text-signal hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
