import { Children, isValidElement, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import LegalToc from "./LegalToc";

/** One line of the "In short" summary, linking to the section it comes from. */
export interface LegalPoint {
  title: string;
  text: string;
  /** The number of the section it summarises. */
  section: number;
}

interface Section {
  id: string;
  number: string;
  title: string;
  body: ReactNode[];
}

/** Splits the page's content at each <h2>, so sections can be numbered and listed. */
function toSections(children: ReactNode): Section[] {
  const sections: Section[] = [];
  Children.toArray(children).forEach((node) => {
    if (isValidElement<{ children?: ReactNode }>(node) && node.type === "h2") {
      const text = String(node.props.children ?? "");
      const m = text.match(/^(\d+)\.\s*(.+)$/);
      const number = m ? m[1] : String(sections.length + 1);
      sections.push({ id: `section-${number}`, number, title: m ? m[2] : text, body: [] });
    } else {
      sections.at(-1)?.body.push(node);
    }
  });
  return sections;
}

const TABS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

/** Shared layout for the Privacy Policy and Terms pages. */
export default function LegalPage({
  title,
  path,
  updated,
  intro,
  points,
  children,
}: {
  title: string;
  path: "/privacy" | "/terms";
  updated: string;
  intro: ReactNode;
  points: LegalPoint[];
  children: ReactNode;
}) {
  const sections = toSections(children);
  const toc = sections.map(({ id, number, title: t }) => ({ id, number, title: t }));

  return (
    <div className="mx-4 mb-24 md:mx-8">
      <header className="pt-2 sm:pt-8">
        <nav aria-label="Legal pages" className="inline-flex rounded-full border border-ink/10 bg-white/80 p-1 dark:border-white/10 dark:bg-charcoal">
          {TABS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              aria-current={t.href === path ? "page" : undefined}
              className={`focus-ring rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                t.href === path ? "bg-gold text-ink" : "text-ink/65 hover:text-ink dark:text-white/65 dark:hover:text-white"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <h1 className="headline mt-7 text-[clamp(2.6rem,7vw,5.5rem)] leading-[1] tracking-[-0.025em] text-ink dark:text-white">{title}</h1>
        <div className="mt-6 max-w-2xl font-serif text-[1.12rem] leading-relaxed text-ink/75 dark:text-white/75">{intro}</div>
        <p className="mt-4 text-sm text-ink/60 dark:text-white/55">Last updated: {updated}</p>
      </header>

      {/* The main points, in plain words, each linking to its full section */}
      <section aria-labelledby="in-short" className="mt-12">
        <h2 id="in-short" className="font-display text-lg font-extrabold text-ink dark:text-white">In short</h2>
        <ul className="mt-4 grid overflow-hidden rounded-3xl bg-navy text-white ring-1 ring-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {points.map((p) => (
            <li key={p.title} className="-ml-px -mt-px border-l border-t border-white/10">
              <a href={`#section-${p.section}`} className="focus-ring group flex h-full flex-col p-6 transition-colors hover:bg-white/[0.05] lg:min-h-[13rem]">
                <span className="headline text-[1.4rem] leading-tight">{p.title}</span>
                <span className="mt-2.5 text-[0.95rem] leading-relaxed text-white/70">{p.text}</span>
                <span className="mt-auto pt-5 text-sm font-semibold text-gold underline-offset-4 group-hover:underline">Read section {p.section}</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-ink/60 dark:text-white/55">This is a guide. The full text below is what applies.</p>
      </section>

      <div className="mt-14 grid gap-x-16 lg:grid-cols-[17rem_minmax(0,1fr)]">
        {/* Contents: beside the text on wide screens, folded above it on phones */}
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-32">
            <LegalToc items={toc} />
          </nav>
        </aside>
        <details className="matte group mb-8 rounded-2xl lg:hidden">
          <summary className="focus-ring flex cursor-pointer list-none items-center justify-between px-5 py-4 font-display font-bold text-ink dark:text-white">
            On this page
            <ChevronDown size={18} aria-hidden="true" className="transition-transform group-open:rotate-180" />
          </summary>
          <ol className="border-t border-ink/10 px-5 py-3 dark:border-white/10">
            {toc.map((i) => (
              <li key={i.id}>
                <a href={`#${i.id}`} className="focus-ring flex gap-3 rounded py-2 text-[0.95rem] text-ink/75 dark:text-white/75">
                  <span className="w-5 shrink-0 tabular-nums text-signal">{i.number}</span>
                  {i.title}
                </a>
              </li>
            ))}
          </ol>
        </details>

        <article className="matte rounded-3xl px-5 py-2 sm:px-10 lg:px-14">
          {sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-title`}
              className="scroll-mt-28 border-t border-ink/10 py-9 first:border-t-0 dark:border-white/10 sm:py-12"
            >
              <h2 id={`${s.id}-title`} className="headline flex gap-4 text-[1.55rem] leading-tight text-ink dark:text-white sm:text-[1.9rem]">
                <span className="text-signal">{s.number}</span>
                {s.title}
              </h2>
              <div className="prose mt-5 max-w-[68ch] text-[1.02rem] leading-[1.75] text-ink/80 dark:prose-invert prose-a:font-medium prose-a:text-signal prose-a:underline-offset-4 prose-strong:text-ink prose-code:rounded prose-code:bg-ink/[0.06] prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-[0.88em] prose-code:before:content-none prose-code:after:content-none prose-li:my-2 prose-li:marker:text-signal dark:text-white/75 dark:prose-strong:text-white dark:prose-code:bg-white/10">
                {s.body}
              </div>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
