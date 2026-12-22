import ToolIcon from "./ToolIcon";

// A small worked example for each tool, shown on its card, so the card says
// what the tool does before anyone opens it. The sums are the ones explained in
// each tool's own questions and answers (lib/tools/catalog.ts). A tool without
// an example here shows its icon.

const BIG = "headline text-[1.6rem] leading-none tracking-[-0.03em] text-ink dark:text-white sm:text-[2.1rem]";
const SMALL = "text-[0.8rem] leading-snug text-ink/60 dark:text-white/55";
const BAR = "bg-ink/15 transition-[background-color,height,width] duration-500 dark:bg-white/15";

/** "This much" on one line, "is that much" under it. */
function Equals({ from, to }: { from: string; to: string }) {
  return (
    <div>
      <p className={`${SMALL} text-[0.95rem]`}>{from}</p>
      <p className={`${BIG} mt-1.5 transition-colors duration-300 group-hover:text-signal`}>{to}</p>
    </div>
  );
}

/** Upright bars; the ones from `gold` on are gold. */
function Bars({ heights, gold, labels }: { heights: number[]; gold: number; labels?: string[] }) {
  return (
    <div className="flex h-20 w-full items-end gap-1.5">
      {heights.map((h, i) => (
        <div key={i} className="flex h-full flex-1 flex-col justify-end gap-1.5">
          <div className={`rounded-t-md ${i >= gold ? "bg-gold" : `${BAR} group-hover:bg-gold/60`}`} style={{ height: `${h}%` }} />
          {labels ? <span className="text-center text-[0.68rem] tabular-nums leading-none text-ink/60 dark:text-white/55">{labels[i]}</span> : null}
        </div>
      ))}
    </div>
  );
}

function Percentage() {
  const c = 2 * Math.PI * 30;
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 76 76" className="h-16 w-16 shrink-0 -rotate-90 sm:h-[4.75rem] sm:w-[4.75rem]">
        <circle cx="38" cy="38" r="30" fill="none" strokeWidth="9" className="stroke-ink/10 dark:stroke-white/10" />
        <circle cx="38" cy="38" r="30" fill="none" strokeWidth="9" strokeLinecap="round" strokeDasharray={`${c * 0.7682} ${c}`} className="stroke-gold" />
      </svg>
      <div>
        <p className="font-display text-lg font-extrabold leading-none text-ink dark:text-white sm:text-xl">76.82%</p>
        <p className={`${SMALL} mt-1.5`}>845 of 1100</p>
      </div>
    </div>
  );
}

function Discount() {
  return (
    <div>
      <p className={`${SMALL} text-[0.95rem] line-through decoration-gold decoration-2`}>Rs 10,000</p>
      <p className={`${BIG} mt-1.5`}>Rs 4,000</p>
      <p className={`${SMALL} mt-2`}>50% off, then 20% more</p>
    </div>
  );
}

function Ruler() {
  return (
    <div className="w-full">
      <Equals from="1 metre" to="3.28 feet" />
      <div className="mt-3 flex h-3.5 items-start justify-between border-t-2 border-gold" aria-hidden="true">
        {Array.from({ length: 21 }, (_, i) => (
          <span key={i} className={`w-px bg-ink/35 dark:bg-white/35 ${i % 5 === 0 ? "h-3.5" : "h-2"}`} />
        ))}
      </div>
    </div>
  );
}

function Temperature() {
  return (
    <div className="flex items-center gap-4">
      <div className="relative h-20 w-4 shrink-0 overflow-hidden rounded-full bg-ink/10 dark:bg-white/10">
        <div className="absolute inset-x-0 bottom-0 h-[55%] rounded-full bg-gold transition-[height] duration-700 ease-out group-hover:h-[82%]" />
      </div>
      <Equals from="40 °C" to="104 °F" />
    </div>
  );
}

function Storage() {
  return (
    <div className="w-full">
      <Equals from="A 64 GB drive shows as" to="59.6 GB" />
      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-ink/10 dark:bg-white/10">
        <div className="h-full w-[93%] rounded-full bg-gold" />
      </div>
    </div>
  );
}

function ProfitLoss() {
  return (
    <div className="grid w-full max-w-[13rem] grid-cols-2 gap-3">
      <div>
        <p className={BIG}>25%</p>
        <p className={`${SMALL} mt-1.5`}>markup</p>
      </div>
      <div>
        <p className={BIG}>20%</p>
        <p className={`${SMALL} mt-1.5`}>margin</p>
      </div>
    </div>
  );
}

function Gpa() {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <p className={BIG}>3.60</p>
        <p className={`${SMALL} mt-2`}>from an A and a B</p>
      </div>
      <div className="hidden gap-1.5 sm:flex">
        {["A", "B"].map((g) => (
          <span key={g} className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink/[0.07] font-display font-bold text-ink dark:bg-white/10 dark:text-white">
            {g}
          </span>
        ))}
      </div>
    </div>
  );
}

const DEMOS: Record<string, () => JSX.Element> = {
  "resume-builder": () => (
    <div className="w-24 -rotate-2 space-y-1.5 rounded-lg bg-white p-3 shadow-lg ring-1 ring-black/10">
      <div className="h-2 w-2/3 rounded-full bg-ink" />
      <div className="h-0.5 w-full bg-gold" />
      {["w-full", "w-11/12", "w-4/5", "w-full", "w-3/5"].map((w, i) => (
        <div key={i} className={`h-1 rounded-full bg-ink/15 ${w}`} />
      ))}
    </div>
  ),
  "age-calculator": () => (
    <div className="flex gap-3 sm:gap-4">
      {[["23", "years"], ["4", "months"], ["12", "days"]].map(([n, l]) => (
        <div key={l}>
          <p className={BIG}>{n}</p>
          <p className={`${SMALL} mt-1.5`}>{l}</p>
        </div>
      ))}
    </div>
  ),
  "percentage-calculator": Percentage,
  "gpa-calculator": Gpa,
  "cgpa-calculator": () => <Bars heights={[52, 60, 57, 70, 78, 88]} gold={5} />,
  "discount-calculator": Discount,
  "salary-calculator": () => (
    <div className="w-full">
      <Bars heights={[4, 9, 28, 48, 60, 69, 76, 82]} gold={7} labels={["0%", "1%", "11%", "20%", "25%", "29%", "32%", "35%"]} />
      <p className={`${SMALL} mt-3`}>Income tax rates for salaried people, 2026-27</p>
    </div>
  ),
  "loan-calculator": () => <Bars heights={[92, 82, 70, 57, 42, 25, 8]} gold={6} />,
  "profit-loss-calculator": ProfitLoss,
  "length-converter": Ruler,
  "weight-converter": () => <Equals from="1 tola of gold" to="11.66 grams" />,
  "temperature-converter": Temperature,
  "data-storage-converter": Storage,
};

/** Cards twice as wide: four of them, so today's calculators fill their rows exactly. */
export const WIDE_DEMOS = new Set(["salary-calculator", "loan-calculator", "length-converter", "cgpa-calculator"]);

export default function ToolDemo({ slug, icon }: { slug: string; icon: string }) {
  const Demo = DEMOS[slug];
  return Demo ? <Demo /> : <ToolIcon name={icon} size={52} className="text-signal" />;
}
