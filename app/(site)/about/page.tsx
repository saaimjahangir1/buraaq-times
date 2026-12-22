import Link from "next/link";
import DecodedWord from "@/components/about/DecodedWord";

// The About page. Its movement (rising, lighting up, the filling line) is tied
// to scrolling by the browser itself: see "Matte surfaces and scroll movement"
// in globals.css. Real team, timeline or readership sections can be added
// once those details are available.

const COVERAGE = [
  { title: "Pakistan", body: "News, developments, public affairs, society, education, governance, and issues shaping communities across Pakistan." },
  { title: "World", body: "Major international developments, geopolitical events, global trends, and stories that influence Pakistan and the wider region." },
  { title: "Business & Economy", body: "Economic developments, entrepreneurship, markets, startups, business trends, employment, and the forces shaping the future of work." },
  { title: "Technology & AI", body: "Emerging technologies, artificial intelligence, innovation, digital transformation, cybersecurity, and the technologies changing everyday life." },
  { title: "Education & Youth", body: "Student life, education, scholarships, opportunities, careers, youth initiatives, and the issues affecting the next generation." },
  { title: "Climate & Environment", body: "Climate change, sustainability, environmental challenges, conservation, renewable energy, and solutions for a more sustainable future." },
  { title: "Society & Culture", body: "Human-interest stories, social issues, culture, communities, changing lifestyles, and the people behind the headlines." },
  { title: "Opinions & Perspectives", body: "Thoughtful perspectives and informed commentary that encourage readers to look at important issues from different angles." },
];

const MISSION_POINTS = [
  "Report important developments with accuracy and responsibility.",
  "Explain complex issues in simple and understandable language.",
  "Give meaningful space to youth perspectives and voices.",
  "Highlight stories that deserve attention but may be overlooked.",
  "Promote informed discussion rather than sensationalism.",
  "Produce original digital content across written, visual, and video formats.",
  "Connect local stories with national and global developments.",
  "Encourage critical thinking, curiosity, and civic awareness.",
  "Create opportunities for emerging writers, journalists, researchers, and storytellers.",
];

const PHILOSOPHY = [
  { title: "Accuracy", body: "We aim to verify information and distinguish facts from assumptions, opinions, and unverified claims." },
  { title: "Context", body: "A headline without context can mislead. We aim to provide the background necessary to understand the significance of a story." },
  { title: "Fairness", body: "We seek to represent relevant perspectives fairly and avoid deliberately misleading or one-sided presentation." },
  { title: "Independence", body: "Editorial decisions should be guided by journalistic value and public interest rather than personal or commercial influence." },
  { title: "Responsibility", body: "We recognize that journalism can affect individuals, communities, institutions, and public discourse. We therefore approach sensitive stories with care." },
  { title: "Transparency", body: "When appropriate, we aim to acknowledge corrections, clarify sources, and distinguish editorial content from other forms of communication." },
];

const ORIGINALS_QUESTIONS = [
  "Why is this happening?",
  "How does it affect me?",
  "What does the data tell us?",
  "What are people not talking about?",
  "What happens next?",
];

const STORY_LINES = [
  "A breaking story should tell you what happened.",
  "An explainer should tell you why.",
  "An analysis should help you understand what it could mean.",
  "A human story should help you see the people behind the numbers.",
  "And a conversation should leave you with a better question than the one you started with.",
];

const FUTURE = [
  "Digital news and reporting",
  "Investigative and long-form journalism",
  "Explainer journalism",
  "Video journalism",
  "Interviews and conversations",
  "Podcasts and audio stories",
  "Data-driven stories",
  "Documentaries",
  "Youth journalism",
  "Special reports",
  "Community-focused storytelling",
  "Original digital shows",
];

const PROMISE_CANT = [
  "We cannot promise that we will cover everything.",
  "We cannot promise that every story will be easy.",
  "And we cannot promise that every answer will be simple.",
];

const PROMISE_CAN = [
  "To seek the facts.",
  "To provide context.",
  "To listen to different perspectives.",
  "To learn when we are wrong.",
];

const WHY = ["Fast enough to keep up.", "Deep enough to understand.", "Simple enough to access.", "Responsible enough to trust."];

const DECODED = [
  "Inflation",
  "Interest rates",
  "Artificial intelligence",
  "Geopolitics",
  "Climate change",
  "Elections",
  "Emerging technologies",
  "Global economic shifts",
];

const TITLE = "headline text-[2.1rem] leading-[1.08] tracking-[-0.02em] text-ink dark:text-white sm:text-[3rem]";
const TEXT = "font-serif text-[1.08rem] leading-[1.7] text-ink/75 dark:text-white/70";

export default function AboutPage() {
  return (
    <div className="mx-4 mb-24 md:mx-8">
      {/* Opening: the statement, over the world map */}
      <section className="flex min-h-[calc(100svh-9rem)] flex-col justify-between gap-14 pb-10 pt-2 sm:pt-8">
        <div>
          <p className="font-display font-bold text-signal">About Buraaq Times</p>
          <h1 className="headline mt-4 text-[clamp(2.75rem,7.2vw,6.65rem)] leading-[0.98] tracking-[-0.035em] text-ink dark:text-white">
            <span className="block">Journalism That Informs.</span> <span className="block">Stories That Matter.</span>
          </h1>
        </div>
        <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[1fr_1fr_1fr]">
          <p className={TEXT}>
            Buraaq Times (TBT) is a youth-driven digital media platform committed to bringing meaningful stories, credible
            information, and deeper perspectives to a generation that is constantly connected but often overwhelmed by
            information.
          </p>
          <p className={TEXT}>
            We believe journalism should do more than tell people what happened — it should help them understand why it
            happened, why it matters, and what comes next.
          </p>
          <p className="headline self-end text-[1.45rem] leading-snug text-signal">
            Our focus is not simply on being the first to report. Our focus is on being worth reading.
          </p>
        </div>
      </section>

      {/* Why: four promises that light up as they're reached */}
      <section className="mt-20 sm:mt-32">
        <div className="grid gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <h2 className={TITLE}>Why Buraaq Times?</h2>
          <p className={TEXT}>
            The way people consume information is changing. News is no longer limited to newspapers, television bulletins, or
            traditional newsrooms — people discover stories through social media, short videos, podcasts, newsletters, search
            engines, and digital communities. At the same time, the volume of information has never been greater. Buraaq Times
            exists at this intersection, building a digital-first platform designed for readers who want information that is:
          </p>
        </div>
        <ul className="mt-14 sm:mt-24">
          {WHY.map((line) => (
            <li
              key={line}
              className="scroll-light headline py-2 text-[clamp(2.1rem,6.9vw,6.25rem)] leading-[1.05] tracking-[-0.03em] text-ink dark:text-white sm:py-3"
            >
              {line}
            </li>
          ))}
        </ul>
      </section>

      {/* Vision and mission */}
      <section className="mt-28 grid gap-5 sm:mt-40 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <div className="scroll-rise rounded-[2rem] bg-navy p-7 text-white ring-1 ring-white/10 sm:p-11">
          <h2 className="headline text-[2rem] leading-tight sm:text-[2.6rem]">Our Vision</h2>
          <p className="mt-5 font-serif text-[1.3rem] leading-[1.5] text-white">
            To build a modern, independent, and youth-oriented media platform that contributes to a more informed, aware, and
            engaged society.
          </p>
          <p className="mt-6 font-serif text-[1.03rem] leading-[1.7] text-white/70">
            The digital age has made information available to everyone — but accessibility has also created a new challenge:
            knowing what to trust, what to understand, and what truly matters. Buraaq Times seeks to bridge that gap, creating
            a media ecosystem where young people can discover the news, understand complex issues, explore diverse
            perspectives, and participate in conversations that shape their communities and their future.
          </p>
        </div>
        <div className="matte scroll-rise rounded-[2rem] p-7 sm:p-11">
          <h2 className="headline text-[2rem] leading-tight text-ink dark:text-white sm:text-[2.6rem]">Our Mission</h2>
          <p className="mt-4 max-w-xl font-serif text-[1.03rem] leading-[1.7] text-ink/75 dark:text-white/70">
            To deliver credible, relevant, accessible, and meaningful journalism for today&apos;s generation. We strive to:
          </p>
          <ul className="mt-5 grid gap-x-10 sm:grid-cols-2">
            {MISSION_POINTS.map((m) => (
              <li key={m} className="border-t border-ink/10 py-3.5 text-[0.97rem] leading-relaxed text-ink/85 dark:border-white/10 dark:text-white/80">
                {m}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* What we cover: an index, one line per desk */}
      <section className="mt-28 sm:mt-40">
        <h2 className={TITLE}>What We Cover</h2>
        <ul className="mt-8 border-b border-ink/15 dark:border-white/15 sm:mt-12">
          {COVERAGE.map((c) => (
            <li
              key={c.title}
              className="group relative grid gap-x-12 gap-y-2 border-t border-ink/15 py-6 dark:border-white/15 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:items-center md:py-7"
            >
              {/* A gold line runs along the top as the pointer reaches the row */}
              <span aria-hidden="true" className="absolute -top-px left-0 h-0.5 w-full origin-left scale-x-0 bg-gold transition-transform duration-500 ease-out group-hover:scale-x-100" />
              <h3 className="headline text-[1.65rem] leading-tight text-ink transition-transform duration-500 ease-out dark:text-white md:text-[2.35rem] md:group-hover:translate-x-3">
                {c.title}
              </h3>
              <p className="max-w-xl text-[0.98rem] leading-relaxed text-ink/70 dark:text-white/65">{c.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Two house formats */}
      <section className="mt-28 grid gap-5 sm:mt-40 lg:grid-cols-2">
        <div className="matte scroll-rise flex flex-col rounded-[2rem] p-7 sm:p-11">
          <h2 className="headline text-[2rem] leading-tight text-ink dark:text-white sm:text-[2.6rem]">TBT Originals</h2>
          <p className="mt-4 font-serif text-[1.03rem] leading-[1.7] text-ink/75 dark:text-white/70">
            Beyond conventional news coverage, TBT Originals is our space for original storytelling — explainers, interviews,
            documentaries, special reports, visual stories, and digital shows that explore subjects beyond the headline,
            designed to make complicated subjects understandable without making them superficial.
          </p>
          <ul className="mt-auto space-y-2 pt-9">
            {ORIGINALS_QUESTIONS.map((q) => (
              <li key={q} className="font-serif text-[1.3rem] italic leading-snug text-ink dark:text-white sm:text-[1.5rem]">
                {q}
              </li>
            ))}
          </ul>
        </div>
        <div className="scroll-rise flex flex-col rounded-[2rem] bg-navy p-7 text-white ring-1 ring-white/10 sm:p-11">
          <h2 className="headline text-[2rem] leading-tight sm:text-[2.6rem]">TBT Decoded</h2>
          <p className="mt-4 font-serif text-[1.03rem] leading-[1.7] text-white/70">
            Many of the most important issues of our time are difficult to understand — from inflation and interest rates to
            artificial intelligence, geopolitics, climate change, elections, emerging technologies, and global economic
            shifts. TBT Decoded breaks these subjects down into accessible, engaging stories so readers and viewers can
            understand the forces shaping their world.
          </p>
          <div className="mt-auto pt-10 text-[1.9rem] text-gold sm:text-[2.7rem]">
            <DecodedWord words={DECODED} />
          </div>
          <p className="mt-6 max-w-md font-display font-semibold text-white">
            Because being informed is not simply knowing the headline — it is understanding the story behind it.
          </p>
        </div>
      </section>

      {/* Young voices */}
      <section className="mt-28 sm:mt-44">
        <h2 className="font-display text-lg font-bold text-signal">A Platform for Young Voices</h2>
        <p className="scroll-light headline mt-5 max-w-[20ch] text-[clamp(2rem,5.6vw,5rem)] leading-[1.06] tracking-[-0.03em] text-ink dark:text-white">
          Young people are not simply the audience of tomorrow. They are part of today&apos;s conversation.
        </p>
        <p className={`${TEXT} mt-8 max-w-2xl lg:ml-auto`}>
          Buraaq Times seeks to create opportunities for young writers, journalists, researchers, students, creators, and
          thinkers to contribute to meaningful conversations — bringing new questions, different experiences, and fresh
          perspectives to journalism, and providing space for ideas, stories, analysis, and experiences from a generation
          actively shaping Pakistan&apos;s future.
        </p>
      </section>

      {/* Philosophy: cards that stack as you scroll */}
      <section className="mt-28 grid gap-x-16 gap-y-8 sm:mt-44 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div>
          <h2 className={`${TITLE} lg:sticky lg:top-36`}>Our Editorial Philosophy</h2>
        </div>
        <ul>
          {PHILOSOPHY.map((v, i) => (
            <li key={v.title} className="sticky pb-4" style={{ top: `calc(6.5rem + ${i} * 0.9rem)` }}>
              <div className="matte flex min-h-[15rem] flex-col justify-between gap-8 rounded-[1.75rem] p-7 shadow-[0_-18px_40px_-28px_rgb(0_0_0/0.45)] sm:p-9">
                <h3 className="headline text-[2rem] leading-none text-ink dark:text-white sm:text-[2.6rem]">{v.title}</h3>
                <p className="max-w-lg font-serif text-[1.05rem] leading-[1.65] text-ink/75 dark:text-white/70">{v.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* From the news to a better question: one line that fills as you read */}
      <section className="mt-28 grid gap-x-16 gap-y-10 sm:mt-44 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <div>
          <h2 className={TITLE}>More Than a News Website</h2>
          <p className={`${TEXT} mt-5 max-w-lg`}>
            Buraaq Times is being built as more than a destination for headlines — it is a platform for information,
            understanding, conversation, and discovery. We want our readers to come to TBT not only when something happens, but
            when they want to understand something.
          </p>
        </div>
        <ol className="story-path relative pl-9 sm:pl-12">
          <span aria-hidden="true" className="absolute bottom-3 left-[5px] top-3 w-0.5 bg-ink/15 dark:bg-white/15" />
          <span aria-hidden="true" className="scroll-fill absolute bottom-3 left-[5px] top-3 w-0.5 origin-top bg-gold" />
          {STORY_LINES.map((line) => (
            <li key={line} className="relative py-5 first:pt-0 last:pb-0">
              <span aria-hidden="true" className="absolute -left-9 top-[1.9rem] h-3 w-3 rounded-full bg-gold ring-4 ring-paper dark:ring-void sm:-left-12 [li:first-child>&]:top-2.5" />
              <p className="headline text-[1.4rem] leading-snug text-ink dark:text-white sm:text-[1.8rem]">{line}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* The commitment: the one solid gold panel on the page */}
      <section className="scroll-rise mt-28 rounded-[2rem] bg-gold p-7 text-ink sm:mt-44 sm:p-14 lg:p-20">
        <h2 className="headline max-w-[18ch] text-[clamp(2.1rem,5vw,4.25rem)] leading-[1.04] tracking-[-0.03em]">
          Our Commitment to Responsible Digital Journalism
        </h2>
        <div className="mt-9 grid gap-x-14 gap-y-5 font-serif text-[1.1rem] leading-[1.65] lg:mt-14 lg:grid-cols-2">
          <p>
            The digital media environment rewards speed, outrage, and attention. We believe journalism should aspire to
            something more — we do not want to contribute to an information environment where sensational headlines replace
            substance, virality replaces verification, or engagement becomes more important than accuracy.
          </p>
          <p>
            Our ambition is to build a platform where credibility and creativity can coexist — journalism that is modern
            without becoming careless, engaging without becoming sensational, and accessible without compromising substance.
          </p>
        </div>
      </section>

      {/* The future */}
      <section className="mt-28 sm:mt-44">
        <div className="grid gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <h2 className={TITLE}>The Future of Buraaq Times</h2>
          <p className={TEXT}>
            We see Buraaq Times as a growing digital newsroom with a strong presence across multiple formats. As technology
            evolves, so will the way we tell stories — but one thing will remain constant: our commitment to meaningful
            journalism.
          </p>
        </div>
        <div className="-mx-4 mt-12 overflow-hidden border-y border-ink/15 py-6 dark:border-white/15 md:-mx-8">
          <div className="word-band">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 ? true : undefined} className="flex shrink-0 items-center">
                {FUTURE.map((f) => (
                  <li key={f} className="flex items-center whitespace-nowrap font-serif text-[1.5rem] text-ink dark:text-white sm:text-[2.1rem]">
                    <span aria-hidden="true" className="mx-6 h-2 w-2 rounded-full bg-gold sm:mx-9" />
                    {f}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* Promise */}
      <section className="mt-28 sm:mt-44">
        <h2 className={TITLE}>Our Promise</h2>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <div className="rounded-[2rem] border border-dashed border-ink/25 p-7 dark:border-white/20 sm:p-11">
            <ul className="space-y-4 font-serif text-[1.2rem] leading-snug text-ink/65 dark:text-white/60">
              {PROMISE_CANT.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <div className="matte rounded-[2rem] p-7 sm:p-11">
            <p className="headline text-[1.5rem] leading-snug text-signal sm:text-[1.8rem]">
              But we can promise to keep asking better questions.
            </p>
            <ul className="mt-5 space-y-2.5 font-serif text-[1.2rem] leading-snug text-ink dark:text-white">
              {PROMISE_CAN.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <p className="mt-6 border-t border-ink/10 pt-6 font-display font-semibold leading-relaxed text-ink dark:border-white/10 dark:text-white">
              And to keep working toward journalism that leaves our readers more informed than when they arrived.
            </p>
          </div>
        </div>
      </section>

      {/* Invitation and sign-off */}
      <section className="mt-28 sm:mt-44">
        <h2 className="headline text-[clamp(2.75rem,9vw,8.5rem)] leading-[0.98] tracking-[-0.035em] text-ink dark:text-white">
          Join the Conversation
        </h2>
        <div className="mt-8 grid items-end gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div>
            <p className={`${TEXT} max-w-2xl`}>
              Buraaq Times is being built for a generation that asks questions. If you have a story worth telling, an idea worth
              exploring, a perspective worth sharing, or an issue that deserves attention, we want to hear from you — because a
              newsroom should not exist in isolation from the society it serves. It should listen to it.
            </p>
            <Link
              href="/contact"
              className="focus-ring mt-8 inline-flex items-center rounded-full bg-signal px-8 py-4 font-semibold text-onsignal transition hover:brightness-110 active:scale-[0.97]"
            >
              Get in touch
            </Link>
          </div>
          <p className="lg:text-right">
            <span className="block font-display text-lg font-bold text-ink dark:text-white">Buraaq Times</span>
            <span className="mt-1 block font-serif text-[1.3rem] italic text-signal">Understand what matters.</span>
          </p>
        </div>
      </section>
    </div>
  );
}
