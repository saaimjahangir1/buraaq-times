"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Star, Pencil, X, Loader2, Plus, Trash2, ExternalLink, CheckCircle2, AlertTriangle, Wrench } from "lucide-react";
import { cmsFetch } from "@/lib/cms-fetch";
import Select from "@/components/Select";

// CMS → Tools: switch tools on/off, edit their pages and AI settings,
// categories, usage and costs, and the AI spending cap and model prices.

type Kind = "page" | "browser" | "ai";
interface AdminTool {
  slug: string;
  name: string;
  description: string;
  category: { slug: string; name: string };
  icon: string;
  kind: Kind;
  href: string;
  ready: boolean;
  enabled: boolean;
  live: boolean;
  featured: boolean;
  sortOrder: number;
  access: "FREE" | "PREMIUM";
  intro: string;
  instructions: string[];
  features: string[];
  faqs: { q: string; a: string }[];
  seoTitle: string;
  seoDescription: string;
  ai: { model: string; prompt: string; visitorDailyLimit: number; readerDailyLimit: number; creditCost: number } | null;
  defaults: { name: string; description: string; intro: string; instructions: string; features: string; ai: { visitorDailyLimit: number; readerDailyLimit: number; creditCost: number } | null };
  overrides: Record<string, string | number | null> | null;
}
interface AdminCategory {
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  defaults: { name: string; description: string; sortOrder: number };
}
interface Data {
  tools: AdminTool[];
  categories: AdminCategory[];
  providers: { id: string; label: string; envKey: string; connected: boolean; defaultModel: string }[];
  settings: { dailySpendCapUsd: number; modelPrices: { model: string; input: number; output: number }[] };
}

const card =
  "rounded-[28px] border border-white/70 bg-white/45 p-5 shadow-[0_18px_44px_-24px_rgba(70,52,25,0.35)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.05] dark:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.8)] sm:p-6";
const field =
  "focus-ring w-full rounded-2xl border border-black/10 bg-white/70 px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-signal dark:border-white/10 dark:bg-white/[0.06] dark:text-white dark:placeholder:text-white/30";
const label = "mb-1 block text-xs font-semibold uppercase tracking-wide text-ink/55 dark:text-white/45";
const btn = "focus-ring inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-50";
const btnPrimary = `${btn} bg-signal text-black shadow-md hover:brightness-105`;
const btnGhost = `${btn} border border-black/10 text-ink/75 hover:bg-black/5 dark:border-white/15 dark:text-white/75 dark:hover:bg-white/10`;
const soft = "text-ink/60 dark:text-white/55";
const KIND_LABEL: Record<Kind, string> = { page: "Own page", browser: "In browser", ai: "AI" };

async function send(url: string, method: string, body: unknown) {
  const res = await cmsFetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Couldn't save");
  return data;
}

function Toggle({ on, disabled, onChange, labelText }: { on: boolean; disabled?: boolean; onChange: (v: boolean) => void; labelText: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={labelText}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`focus-ring relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-40 ${on ? "bg-signal" : "bg-black/15 dark:bg-white/15"}`}
    >
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${on ? "left-[22px]" : "left-0.5"}`} />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Tool editor (opens over the page)

function ToolEditor({ tool, categories, onClose, onSaved }: { tool: AdminTool; categories: AdminCategory[]; onClose: () => void; onSaved: () => void }) {
  const o = tool.overrides ?? {};
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const num = (v: unknown) => (typeof v === "number" ? String(v) : "");
  const [f, setF] = useState({
    name: str(o.name),
    description: str(o.description),
    categorySlug: tool.category.slug,
    access: tool.access,
    intro: str(o.intro),
    instructions: str(o.instructions),
    features: str(o.features),
    seoTitle: str(o.seoTitle),
    seoDescription: str(o.seoDescription),
    aiModel: str(o.aiModel),
    aiPrompt: str(o.aiPrompt),
    visitorDailyLimit: num(o.visitorDailyLimit),
    readerDailyLimit: num(o.readerDailyLimit),
    creditCost: num(o.creditCost),
  });
  const [faqs, setFaqs] = useState<{ q: string; a: string }[]>(o.faqsJson ? tool.faqs : []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const optNum = (v: string) => (v.trim() === "" ? null : Math.max(0, Math.round(Number(v))));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await send(`/api/cms/tools/${tool.slug}`, "PATCH", {
        name: f.name,
        description: f.description,
        categorySlug: f.categorySlug,
        access: f.access,
        intro: f.intro,
        instructions: f.instructions,
        features: f.features,
        seoTitle: f.seoTitle,
        seoDescription: f.seoDescription,
        faqs: faqs.filter((x) => x.q.trim() && x.a.trim()),
        ...(tool.kind === "ai"
          ? {
              aiModel: f.aiModel,
              aiPrompt: f.aiPrompt,
              visitorDailyLimit: optNum(f.visitorDailyLimit),
              readerDailyLimit: optNum(f.readerDailyLimit),
              creditCost: optNum(f.creditCost),
            }
          : {}),
      });
      onSaved();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save");
    } finally {
      setSaving(false);
    }
  };

  // Called as a function (not <Field/>), so inputs keep focus while typing.
  const fieldEl = ({ k, title, placeholder, rows, hint }: { k: keyof typeof f; title: string; placeholder?: string; rows?: number; hint?: string }) => (
    <div>
      <label htmlFor={`te-${k}`} className={label}>
        {title}
      </label>
      {rows ? (
        <textarea id={`te-${k}`} rows={rows} value={f[k]} onChange={set(k)} placeholder={placeholder} className={`${field} resize-y`} />
      ) : (
        <input id={`te-${k}`} value={f[k]} onChange={set(k)} placeholder={placeholder} className={field} />
      )}
      {hint ? <p className={`mt-1 text-[11px] ${soft}`}>{hint}</p> : null}
    </div>
  );

  return createPortal(
    <div className="fixed inset-0 z-[70] flex justify-end bg-black/35 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={`Edit ${tool.name}`} className="flex h-full w-full max-w-2xl flex-col bg-[#f6f1e8] shadow-2xl dark:bg-[#1d1914]">
        <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-4 dark:border-white/10">
          <div className="min-w-0">
            <p className="truncate font-display text-lg font-semibold text-ink dark:text-white">{tool.name}</p>
            <p className={`text-xs ${soft}`}>Leave a field empty to use the default shown in grey.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="focus-ring rounded-full p-2 text-ink/60 hover:bg-black/5 dark:text-white/60 dark:hover:bg-white/10">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {fieldEl({ k: "name", title: "Name", placeholder: tool.defaults.name })}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className={label}>Category</span>
                <Select value={f.categorySlug} onChange={(v) => setF((x) => ({ ...x, categorySlug: v }))} options={categories.map((c) => ({ value: c.slug, label: c.name }))} />
              </div>
              <div>
                <span className={label}>Access</span>
                <Select value={f.access} onChange={(v) => setF((x) => ({ ...x, access: v as "FREE" | "PREMIUM" }))} options={[{ value: "FREE", label: "Free" }, { value: "PREMIUM", label: "Premium" }]} />
              </div>
            </div>
          </div>
          {fieldEl({ k: "description", title: "Card description", placeholder: tool.defaults.description, hint: "One line, shown on the tool's card (max 200 characters)." })}
          {fieldEl({ k: "intro", title: "Page introduction", placeholder: tool.defaults.intro, rows: 3 })}
          <div className="grid gap-4 sm:grid-cols-2">
            {fieldEl({ k: "instructions", title: "How to use it (one step per line)", placeholder: tool.defaults.instructions, rows: 5 })}
            {fieldEl({ k: "features", title: "Features (one per line)", placeholder: tool.defaults.features, rows: 5 })}
          </div>

          <div>
            <span className={label}>Questions and answers</span>
            {!faqs.length && tool.faqs.length ? <p className={`mb-2 text-xs ${soft}`}>Using {tool.faqs.length} default {tool.faqs.length === 1 ? "question" : "questions"}. Add your own to replace them.</p> : null}
            <div className="space-y-2">
              {faqs.map((q, i) => (
                <div key={i} className="rounded-2xl border border-black/10 p-3 dark:border-white/10">
                  <div className="flex gap-2">
                    <input aria-label="Question" value={q.q} onChange={(e) => setFaqs((x) => x.map((y, j) => (j === i ? { ...y, q: e.target.value } : y)))} placeholder="Question" className={field} />
                    <button type="button" aria-label="Remove question" onClick={() => setFaqs((x) => x.filter((_, j) => j !== i))} className="focus-ring rounded-full p-2 text-ink/50 hover:bg-red-500/10 hover:text-red-700 dark:text-white/50">
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <textarea aria-label="Answer" rows={2} value={q.a} onChange={(e) => setFaqs((x) => x.map((y, j) => (j === i ? { ...y, a: e.target.value } : y)))} placeholder="Answer" className={`${field} mt-2 resize-y`} />
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setFaqs((x) => [...x, ...(x.length || !tool.faqs.length ? [{ q: "", a: "" }] : tool.faqs)])} className={`${btnGhost} mt-2`}>
              <Plus size={15} /> {faqs.length || !tool.faqs.length ? "Add a question" : "Edit the default questions"}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {fieldEl({ k: "seoTitle", title: "Search title", placeholder: tool.name, hint: "Max 70 characters." })}
            {fieldEl({ k: "seoDescription", title: "Search description", placeholder: tool.description, hint: "Max 170 characters." })}
          </div>

          {tool.kind === "ai" ? (
            <div className="space-y-4 rounded-2xl border border-signal/40 p-4">
              <p className="text-sm font-semibold text-ink dark:text-white">AI settings</p>
              {fieldEl({ k: "aiModel", title: "Model", placeholder: "Site default (GEMINI_MODEL)", hint: "For example gemini-3.1-flash-lite. The provider is picked from the name." })}
              {fieldEl({ k: "aiPrompt", title: "Extra instructions for the AI", rows: 3, placeholder: "Added to the tool's built-in instructions, e.g. “Prefer Pakistani examples.”" })}
              <div className="grid grid-cols-3 gap-3">
                {fieldEl({ k: "visitorDailyLimit", title: "Visitor runs / day", placeholder: String(tool.defaults.ai?.visitorDailyLimit ?? "") })}
                {fieldEl({ k: "readerDailyLimit", title: "Reader runs / day", placeholder: String(tool.defaults.ai?.readerDailyLimit ?? "") })}
                {fieldEl({ k: "creditCost", title: "Credits per run", placeholder: String(tool.defaults.ai?.creditCost ?? "") })}
              </div>
              <p className={`text-[11px] ${soft}`}>0 runs a day means no limit. Credits are used once reader accounts and payments arrive (Phase 4).</p>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-black/[0.06] px-5 py-4 dark:border-white/10">
          <p className="min-w-0 truncate text-sm text-red-700 dark:text-red-300">{error}</p>
          <div className="flex shrink-0 gap-2">
            <button onClick={onClose} className={btnGhost}>
              Cancel
            </button>
            <button onClick={save} disabled={saving} className={btnPrimary}>
              {saving ? <Loader2 size={15} className="animate-spin" /> : null} Save
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ---------------------------------------------------------------------------
// Tabs

function ToolsTab({ data, reload }: { data: Data; reload: () => void }) {
  const [editing, setEditing] = useState<AdminTool | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "live" | "planned">("all");

  const patch = async (slug: string, body: Record<string, unknown>) => {
    setBusy(slug);
    setError("");
    try {
      await send(`/api/cms/tools/${slug}`, "PATCH", body);
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't save");
    } finally {
      setBusy(null);
    }
  };

  const live = data.tools.filter((t) => t.live).length;
  const ready = data.tools.filter((t) => t.ready).length;
  const shown = data.tools.filter((t) => (filter === "live" ? t.live : filter === "planned" ? !t.ready : true));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className={`text-sm ${soft}`}>
          <strong className="text-ink dark:text-white">{live}</strong> live · {ready - live} built but off · {data.tools.length - ready} planned
        </p>
        <div className="flex gap-1 rounded-full bg-black/[0.06] p-1 dark:bg-white/10">
          {(["all", "live", "planned"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              aria-pressed={filter === k}
              className={`focus-ring rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${filter === k ? "bg-ink text-white dark:bg-white dark:text-ink" : "text-ink/60 dark:text-white/60"}`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      {error ? <p className="text-sm text-red-700 dark:text-red-300">{error}</p> : null}

      <div className="overflow-x-auto overscroll-x-contain rounded-glass border border-black/10 dark:border-white/10">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-white/60 text-xs uppercase tracking-wide text-ink/55 dark:bg-white/[0.03] dark:text-white/40">
            <tr>
              <th className="px-4 py-3 font-medium">Tool</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Access</th>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium">Featured</th>
              <th className="px-4 py-3 font-medium">On site</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5 dark:divide-white/5">
            {shown.map((t) => (
              <tr key={t.slug} className={t.ready ? "" : "opacity-60"}>
                <td className="px-4 py-3">
                  <p className="font-medium text-ink dark:text-white">{t.name}</p>
                  <p className={`font-mono text-[11px] ${soft}`}>{t.href}</p>
                </td>
                <td className={`whitespace-nowrap px-4 py-3 ${soft}`}>{t.category.name}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className="rounded-full bg-black/[0.06] px-2 py-0.5 text-[10px] font-semibold uppercase text-ink/70 dark:bg-white/10 dark:text-white/70">{KIND_LABEL[t.kind]}</span>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${t.access === "PREMIUM" ? "bg-amber-400/20 text-amber-800 dark:text-amber-300" : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"}`}>
                    {t.access === "PREMIUM" ? "Premium" : "Free"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <input
                    type="number"
                    min={0}
                    aria-label={`Order of ${t.name}`}
                    defaultValue={t.sortOrder}
                    onBlur={(e) => Number(e.target.value) !== t.sortOrder && patch(t.slug, { sortOrder: Math.max(0, Math.round(Number(e.target.value) || 0)) })}
                    className="focus-ring w-16 rounded-xl border border-black/10 bg-white/70 px-2 py-1 text-sm text-ink dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                  />
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => patch(t.slug, { featured: !t.featured })}
                    disabled={busy === t.slug}
                    aria-pressed={t.featured}
                    aria-label={t.featured ? `Unfeature ${t.name}` : `Feature ${t.name}`}
                    className={`focus-ring rounded-full p-1.5 transition ${t.featured ? "text-amber-500" : "text-ink/30 hover:text-amber-500 dark:text-white/30"}`}
                  >
                    <Star size={17} fill={t.featured ? "currentColor" : "none"} />
                  </button>
                </td>
                <td className="whitespace-nowrap px-4 py-3">
                  {t.ready ? (
                    <div className="flex items-center gap-2">
                      <Toggle on={t.enabled} disabled={busy === t.slug} onChange={(v) => patch(t.slug, { enabled: v })} labelText={`Show ${t.name} on the site`} />
                      {busy === t.slug ? <Loader2 size={14} className="animate-spin text-ink/50" /> : null}
                    </div>
                  ) : (
                    <span className={`text-xs ${soft}`}>Not built yet</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {t.live ? (
                      <a href={t.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${t.name}`} className="focus-ring rounded-lg p-1.5 text-ink/55 hover:bg-black/5 hover:text-ink dark:text-white/50 dark:hover:bg-white/10">
                        <ExternalLink size={15} />
                      </a>
                    ) : null}
                    <button onClick={() => setEditing(t)} aria-label={`Edit ${t.name}`} className="focus-ring rounded-lg p-1.5 text-ink/55 hover:bg-black/5 hover:text-ink dark:text-white/50 dark:hover:bg-white/10">
                      <Pencil size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing ? <ToolEditor tool={editing} categories={data.categories} onClose={() => setEditing(null)} onSaved={reload} /> : null}
    </div>
  );
}

function CategoryRow({ c, onSaved }: { c: AdminCategory; onSaved: () => void }) {
  const [name, setName] = useState(c.name === c.defaults.name ? "" : c.name);
  const [description, setDescription] = useState(c.description === c.defaults.description ? "" : c.description);
  const [order, setOrder] = useState(String(c.sortOrder));
  const [state, setState] = useState<"" | "saving" | "saved" | string>("");
  const save = async () => {
    setState("saving");
    try {
      await send(`/api/cms/tools/categories/${c.slug}`, "PATCH", { name, description, sortOrder: Math.max(0, Math.round(Number(order) || 0)) });
      setState("saved");
      onSaved();
    } catch (e) {
      setState(e instanceof Error ? e.message : "Couldn't save");
    }
  };
  return (
    <div className="grid gap-3 rounded-2xl border border-black/10 p-4 dark:border-white/10 md:grid-cols-[200px_minmax(0,1fr)_90px_auto] md:items-end">
      <div>
        <label className={label} htmlFor={`cn-${c.slug}`}>
          Name
        </label>
        <input id={`cn-${c.slug}`} value={name} onChange={(e) => setName(e.target.value)} placeholder={c.defaults.name} className={field} />
      </div>
      <div>
        <label className={label} htmlFor={`cd-${c.slug}`}>
          Description
        </label>
        <input id={`cd-${c.slug}`} value={description} onChange={(e) => setDescription(e.target.value)} placeholder={c.defaults.description} className={field} />
      </div>
      <div>
        <label className={label} htmlFor={`co-${c.slug}`}>
          Order
        </label>
        <input id={`co-${c.slug}`} type="number" min={0} value={order} onChange={(e) => setOrder(e.target.value)} className={field} />
      </div>
      <div className="flex items-center gap-2">
        <button onClick={save} disabled={state === "saving"} className={btnPrimary}>
          {state === "saving" ? <Loader2 size={15} className="animate-spin" /> : null} Save
        </button>
        {state === "saved" ? <CheckCircle2 size={16} className="text-emerald-600" aria-label="Saved" /> : null}
      </div>
      {state && state !== "saving" && state !== "saved" ? <p className="text-sm text-red-700 dark:text-red-300 md:col-span-4">{state}</p> : null}
    </div>
  );
}

interface Usage {
  days: number;
  today: { runs: number; costUsd: number };
  tools: { slug: string; runs: number; errors: number; inputTokens: number; outputTokens: number; costUsd: number }[];
  errors: { id: string; toolSlug: string; model: string | null; error: string | null; createdAt: string }[];
}

const usd = (n: number) => (n === 0 ? "$0" : n < 0.01 ? "< $0.01" : `$${n.toFixed(2)}`);

function UsageTab({ names }: { names: Map<string, string> }) {
  const [u, setU] = useState<Usage | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => {
    fetch("/api/cms/tools/usage?days=30", { cache: "no-store" })
      .then(async (r) => (r.ok ? setU(await r.json()) : setErr((await r.json().catch(() => ({}))).error || "Couldn't load usage")))
      .catch(() => setErr("Couldn't load usage"));
  }, []);
  if (err) return <p className="text-sm text-red-700 dark:text-red-300">{err}</p>;
  if (!u) return <p className={`text-sm ${soft}`}>Loading…</p>;
  const total = u.tools.reduce((a, t) => ({ runs: a.runs + t.runs, errors: a.errors + t.errors, cost: a.cost + t.costUsd }), { runs: 0, errors: 0, cost: 0 });
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-4">
        {[
          ["Runs today", String(u.today.runs)],
          ["AI cost today", usd(u.today.costUsd)],
          [`Runs, last ${u.days} days`, String(total.runs)],
          [`AI cost, last ${u.days} days`, usd(total.cost)],
        ].map(([k, v]) => (
          <div key={k} className={card}>
            <p className={`text-xs ${soft}`}>{k}</p>
            <p className="mt-1 text-2xl font-light text-ink dark:text-white">{v}</p>
          </div>
        ))}
      </div>
      <div className="overflow-x-auto overscroll-x-contain rounded-glass border border-black/10 dark:border-white/10">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-white/60 text-xs uppercase tracking-wide text-ink/55 dark:bg-white/[0.03] dark:text-white/40">
            <tr>
              <th className="px-4 py-3 font-medium">Tool</th>
              <th className="px-4 py-3 font-medium">Runs</th>
              <th className="px-4 py-3 font-medium">Errors</th>
              <th className="px-4 py-3 font-medium">Tokens in / out</th>
              <th className="px-4 py-3 font-medium">AI cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5 dark:divide-white/5">
            {u.tools.length === 0 ? (
              <tr>
                <td colSpan={5} className={`px-4 py-8 text-center ${soft}`}>
                  No AI tool runs yet. Calculators and PDF tools run in visitors&apos; browsers and aren&apos;t counted here.
                </td>
              </tr>
            ) : (
              u.tools.map((t) => (
                <tr key={t.slug}>
                  <td className="px-4 py-3 text-ink dark:text-white">{names.get(t.slug) ?? t.slug}</td>
                  <td className="px-4 py-3">{t.runs}</td>
                  <td className={`px-4 py-3 ${t.errors ? "text-red-700 dark:text-red-300" : soft}`}>{t.errors}</td>
                  <td className={`px-4 py-3 ${soft}`}>
                    {t.inputTokens.toLocaleString("en-US")} / {t.outputTokens.toLocaleString("en-US")}
                  </td>
                  <td className="px-4 py-3">{usd(t.costUsd)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold text-ink dark:text-white">Recent errors</p>
        {u.errors.length === 0 ? (
          <p className={`text-sm ${soft}`}>None.</p>
        ) : (
          <ul className="space-y-2">
            {u.errors.map((e) => (
              <li key={e.id} className="flex gap-2 rounded-2xl bg-red-500/[0.07] p-3 text-sm">
                <AlertTriangle size={15} className="mt-0.5 shrink-0 text-red-700 dark:text-red-300" />
                <span className="min-w-0">
                  <span className="font-medium text-ink dark:text-white">{names.get(e.toolSlug) ?? e.toolSlug}</span>
                  <span className={`ml-2 text-xs ${soft}`}>{new Date(e.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                  <span className="block break-words text-xs text-ink/70 dark:text-white/65">{e.error}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function SettingsTab({ data, reload }: { data: Data; reload: () => void }) {
  const [cap, setCap] = useState(String(data.settings.dailySpendCapUsd || ""));
  const [prices, setPrices] = useState(data.settings.modelPrices.length ? data.settings.modelPrices.map((p) => ({ model: p.model, input: String(p.input), output: String(p.output) })) : [{ model: data.providers[0]?.defaultModel ?? "", input: "", output: "" }]);
  const [state, setState] = useState("");
  const save = async () => {
    setState("saving");
    try {
      await send("/api/cms/tools/settings", "PUT", {
        dailySpendCapUsd: Math.max(0, Number(cap) || 0),
        modelPrices: prices.filter((p) => p.model.trim()).map((p) => ({ model: p.model.trim(), input: Math.max(0, Number(p.input) || 0), output: Math.max(0, Number(p.output) || 0) })),
      });
      setState("saved");
      reload();
    } catch (e) {
      setState(e instanceof Error ? e.message : "Couldn't save");
    }
  };
  return (
    <div className="space-y-5">
      <section className={card}>
        <p className="text-[15px] font-semibold text-ink dark:text-white">AI providers</p>
        <p className={`mt-1 text-sm ${soft}`}>Keys live in the server&apos;s settings (.env on the VPS, Environment Variables on Vercel), never in this page.</p>
        <ul className="mt-3 space-y-2">
          {data.providers.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-2 text-sm">
              {p.connected ? <CheckCircle2 size={16} className="text-emerald-600" /> : <AlertTriangle size={16} className="text-amber-600" />}
              <span className="font-medium text-ink dark:text-white">{p.label}</span>
              <span className={soft}>{p.connected ? `connected · default model ${p.defaultModel}` : `not connected (add ${p.envKey})`}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={card}>
        <p className="text-[15px] font-semibold text-ink dark:text-white">Daily AI spending cap</p>
        <p className={`mt-1 text-sm ${soft}`}>When today&apos;s AI cost reaches this, free AI runs pause until midnight (Pakistan time). 0 = no cap. Needs model prices below.</p>
        <div className="mt-3 flex max-w-xs items-center gap-2">
          <span className="text-sm text-ink dark:text-white">US$</span>
          <input aria-label="Daily cap in US dollars" type="number" min={0} step="0.5" value={cap} onChange={(e) => setCap(e.target.value)} placeholder="0" className={field} />
        </div>
      </section>

      <section className={card}>
        <p className="text-[15px] font-semibold text-ink dark:text-white">Model prices</p>
        <p className={`mt-1 text-sm ${soft}`}>US dollars per million tokens, from the provider&apos;s price list. Used to show what each run cost.</p>
        <div className="mt-3 space-y-2">
          <div className={`grid grid-cols-[minmax(0,1fr)_100px_100px_36px] gap-2 px-1 text-[11px] font-semibold uppercase tracking-wide ${soft}`}>
            <span>Model</span>
            <span>Input $ / 1M</span>
            <span>Output $ / 1M</span>
            <span />
          </div>
          {prices.map((p, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_100px_100px_36px] items-center gap-2">
              <input aria-label="Model" value={p.model} onChange={(e) => setPrices((x) => x.map((y, j) => (j === i ? { ...y, model: e.target.value } : y)))} placeholder="gemini-3.1-flash-lite" className={field} />
              <input aria-label="Input price" type="number" min={0} step="0.01" value={p.input} onChange={(e) => setPrices((x) => x.map((y, j) => (j === i ? { ...y, input: e.target.value } : y)))} placeholder="Input $" className={field} />
              <input aria-label="Output price" type="number" min={0} step="0.01" value={p.output} onChange={(e) => setPrices((x) => x.map((y, j) => (j === i ? { ...y, output: e.target.value } : y)))} placeholder="Output $" className={field} />
              <button type="button" aria-label="Remove model" onClick={() => setPrices((x) => x.filter((_, j) => j !== i))} className="focus-ring rounded-full p-2 text-ink/50 hover:bg-red-500/10 hover:text-red-700 dark:text-white/50">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => setPrices((x) => [...x, { model: "", input: "", output: "" }])} className={`${btnGhost} mt-2`}>
          <Plus size={15} /> Add a model
        </button>
      </section>

      <div className="flex items-center gap-3">
        <button onClick={save} disabled={state === "saving"} className={btnPrimary}>
          {state === "saving" ? <Loader2 size={15} className="animate-spin" /> : null} Save settings
        </button>
        {state === "saved" ? <span className="text-sm text-emerald-700 dark:text-emerald-300">Saved</span> : state && state !== "saving" ? <span className="text-sm text-red-700 dark:text-red-300">{state}</span> : null}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

const TABS = [
  ["tools", "Tools"],
  ["categories", "Categories"],
  ["usage", "Usage & costs"],
  ["settings", "Settings"],
] as const;

export default function ToolsAdmin() {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("tools");
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/cms/tools", { cache: "no-store" });
      const d = await res.json();
      if (res.ok) setData(d);
      else setError(d.error || "Couldn't load tools");
    } catch {
      setError("Couldn't reach the server");
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-ink dark:text-white">
            <Wrench size={22} /> Buraaq Tools
          </h1>
          <p className={`mt-1 max-w-2xl text-sm ${soft}`}>Switch tools on or off, edit their pages and AI settings, and watch usage and costs. Changes show on the site within a few minutes.</p>
        </div>
        <Link href="/tools" target="_blank" className={btnGhost}>
          <ExternalLink size={15} /> View the directory
        </Link>
      </div>

      <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-black/[0.06] p-1 dark:bg-white/10" role="tablist">
        {TABS.map(([k, t]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`focus-ring shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${tab === k ? "bg-ink text-white shadow dark:bg-white dark:text-ink" : "text-ink/65 hover:text-ink dark:text-white/60 dark:hover:text-white"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {error ? <p className="text-sm text-red-700 dark:text-red-300">{error}</p> : null}
      {!data ? (
        !error ? <p className={`text-sm ${soft}`}>Loading…</p> : null
      ) : tab === "tools" ? (
        <ToolsTab data={data} reload={load} />
      ) : tab === "categories" ? (
        <div className="space-y-3">
          {data.categories.map((c) => (
            <CategoryRow key={c.slug} c={c} onSaved={load} />
          ))}
        </div>
      ) : tab === "usage" ? (
        <UsageTab names={new Map(data.tools.map((t) => [t.slug, t.name]))} />
      ) : (
        <SettingsTab data={data} reload={load} />
      )}
    </div>
  );
}
