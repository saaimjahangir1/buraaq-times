import type { ComponentType } from "react";
import dynamic from "next/dynamic";

// slug → the tool's working interface. Each entry is loaded only on its own
// page (next/dynamic), so one tool's code never slows down another's.
//
// A tool needs an entry here (or a "page" kind in the catalog) and
// `ready: true` in lib/tools/catalog.ts before it can be switched on.

type ToolUi = ComponentType<{ slug: string }>;

const loading = () => <div className="glass-strong h-[26rem] animate-pulse rounded-[2rem]" aria-hidden="true" />;
const opts = { loading };

export const TOOL_INTERFACES: Record<string, ToolUi> = {
  // Calculate and convert
  "age-calculator": dynamic(() => import("./calculators/AgeCalculator"), opts) as ToolUi,
  "percentage-calculator": dynamic(() => import("./calculators/PercentageCalculator"), opts) as ToolUi,
  "gpa-calculator": dynamic(() => import("./calculators/GpaCalculator"), opts) as ToolUi,
  "cgpa-calculator": dynamic(() => import("./calculators/CgpaCalculator"), opts) as ToolUi,
  "discount-calculator": dynamic(() => import("./calculators/DiscountCalculator"), opts) as ToolUi,
  "salary-calculator": dynamic(() => import("./calculators/SalaryCalculator"), opts) as ToolUi,
  "loan-calculator": dynamic(() => import("./calculators/LoanCalculator"), opts) as ToolUi,
  "profit-loss-calculator": dynamic(() => import("./calculators/ProfitLossCalculator"), opts) as ToolUi,
  "length-converter": dynamic(() => import("./calculators/converters").then((m) => m.LengthConverter), opts) as ToolUi,
  "weight-converter": dynamic(() => import("./calculators/converters").then((m) => m.WeightConverter), opts) as ToolUi,
  "temperature-converter": dynamic(() => import("./calculators/converters").then((m) => m.TemperatureConverter), opts) as ToolUi,
  "data-storage-converter": dynamic(() => import("./calculators/converters").then((m) => m.DataStorageConverter), opts) as ToolUi,
};
