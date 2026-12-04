import type { Metadata } from "next";
import { pageAlternates } from "@/lib/seo";
import Link from "next/link";
import { ChevronRight, FileText } from "lucide-react";
import ResumeBuilder from "@/components/resume/ResumeBuilder";

export const metadata: Metadata = {
  alternates: pageAlternates("/tools/resume-builder"),
  title: "AI Resume Builder",
  description:
    "Turn rough notes about your work, studies and skills into a clean, professional resume, then download it as a PDF. Free, from Buraaq Times.",
  openGraph: {
    title: "AI Resume Builder | Buraaq Times",
    description: "Turn rough notes into a clean, professional resume and download it as a PDF.",
  },
};

export default function ResumeBuilderPage() {
  return (
    <div className="mx-4 pb-24 md:mx-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-ink/55 dark:text-white/50">
        <Link href="/" className="focus-ring rounded hover:text-ink dark:hover:text-white">Home</Link>
        <ChevronRight size={13} aria-hidden="true" />
        <Link href="/tools" className="focus-ring rounded hover:text-ink dark:hover:text-white">Tools</Link>
        <ChevronRight size={13} aria-hidden="true" />
        <Link href="/tools/category/ai" className="focus-ring rounded font-semibold text-signal">Write with AI</Link>
      </nav>

      <header className="mt-5 flex items-start gap-5 border-b border-ink/10 pb-7 dark:border-white/10">
        <span className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy text-gold shadow-[0_12px_30px_-14px_rgb(16_37_72/0.7)] ring-1 ring-gold/30 sm:flex">
          <FileText size={28} aria-hidden="true" />
        </span>
        <div className="min-w-0 max-w-3xl">
          <h1 className="headline text-[2.3rem] leading-[1.05] text-ink dark:text-white sm:text-5xl">
            Write the notes. We&apos;ll write the resume.
          </h1>
          <p className="mt-4 max-w-2xl font-serif text-[1.08rem] leading-relaxed text-ink/70 dark:text-white/65">
            Tell us what you&apos;ve done in your own words. Our AI turns it into clear, professional bullet points without
            inventing anything, and you download a ready-to-send PDF.
          </p>
        </div>
      </header>

      <div className="mx-auto mt-8 w-full max-w-5xl">
        <ResumeBuilder />
      </div>
    </div>
  );
}
