import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import DottedGlobe from "@/components/DottedGlobe";

// The sign-in screen shared by the CMS and the proofreading desk: a black
// panel with the masthead on the left (desktop), the form on the right.
// Always dark, in the public site's matte black and gold (not the warm CMS theme).
export default function AuthShell({
  headline,
  text,
  children,
}: {
  headline: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="dark site-auth relative min-h-screen overflow-hidden bg-void text-white">
      {/* Background light */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(closest-side,rgb(242_181_58/0.14),transparent)]" />
        <div className="absolute -bottom-48 right-[-10rem] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgb(255_255_255/0.05),transparent)]" />
      </div>

      <div className="relative grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,36rem)]">
        {/* Brand panel (desktop) */}
        <aside className="relative hidden overflow-hidden border-r border-white/10 bg-navy/60 p-12 lg:flex lg:flex-col xl:p-16">
          <Link href="/" aria-label="Buraaq Times home" className="focus-ring relative z-10 inline-block self-start rounded">
            <BrandMark tone="ink" idle={false} className="aspect-[423/125] h-14 text-white" />
          </Link>

          <div className="pointer-events-none relative z-10 mt-auto max-w-lg [&_a]:pointer-events-auto">
            <h2 className="headline text-[2.6rem] leading-[1.08] text-white xl:text-5xl">{headline}</h2>
            <p className="mt-5 max-w-md font-serif text-[1.05rem] leading-relaxed text-white/65">{text}</p>
            <Link
              href="/"
              className="focus-ring group mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/75 transition hover:border-gold hover:text-gold"
            >
              <ArrowLeft size={15} aria-hidden="true" className="transition group-hover:-translate-x-0.5" />
              Back to Buraaq Times
            </Link>
          </div>

          {/* The turning globe, with stories travelling over it. It can be spun by dragging. */}
          <DottedGlobe className="absolute right-[-7%] top-[43%] w-[clamp(27rem,min(46vw,90svh),52rem)] max-w-none -translate-y-1/2" />
          {/* Keeps the words readable where they cross the globe */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(75%_62%_at_12%_92%,rgb(var(--void)/0.94)_35%,rgb(var(--void)/0.6)_62%,transparent)]" />
        </aside>

        {/* Form */}
        <main className="flex items-center justify-center px-4 py-12 sm:px-8">
          <div className="w-full max-w-md animate-[fade-in_0.5s_ease-out]">{children}</div>
        </main>
      </div>
    </div>
  );
}
