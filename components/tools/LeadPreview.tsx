import ToolIcon from "./ToolIcon";

// A picture of what the featured tool makes, on its dark card. The Resume Builder gets a small
// resume page; other tools show their icon large until they get their own.

function ResumePages() {
  const line = "h-1.5 rounded-full bg-ink/15";
  return (
    <div className="relative mx-auto h-64 w-full max-w-sm sm:h-72" aria-hidden="true">
      <div className="absolute right-2 top-8 h-[88%] w-[68%] rotate-[5deg] rounded-xl bg-white/25 shadow-lg ring-1 ring-black/5 transition-transform duration-500 ease-out group-hover:rotate-[8deg]" />
      <div className="absolute left-3 top-0 h-[92%] w-[72%] -rotate-[2deg] rounded-xl bg-white p-5 transition-transform duration-500 ease-out group-hover:-rotate-[4deg] shadow-2xl ring-1 ring-black/5">
        <div className="h-3 w-2/3 rounded-full bg-ink" />
        <div className="mt-2 h-1.5 w-1/2 rounded-full bg-ink/30" />
        <div className="my-4 h-0.5 w-full bg-gold" />
        <div className="h-2 w-1/4 rounded-full bg-gold" />
        <div className="mt-2.5 space-y-1.5">
          <div className={`${line} w-full`} />
          <div className={`${line} w-11/12`} />
          <div className={`${line} w-4/5`} />
        </div>
        <div className="mt-4 h-2 w-1/3 rounded-full bg-gold" />
        <div className="mt-2.5 space-y-1.5">
          <div className={`${line} w-full`} />
          <div className={`${line} w-3/4`} />
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {[10, 14, 8, 12].map((w, i) => (
            <span key={i} className="h-3 rounded-full bg-ink/10" style={{ width: `${w * 4}px` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function LeadPreview({ slug, icon }: { slug: string; icon: string }) {
  if (slug === "resume-builder") return <ResumePages />;
  return (
    <div className="mx-auto flex aspect-square w-full max-w-[15rem] items-center justify-center rounded-[2rem] border border-white/15 text-gold" aria-hidden="true">
      <ToolIcon name={icon} size={88} />
    </div>
  );
}
