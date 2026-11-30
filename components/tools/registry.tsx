import type { ComponentType } from "react";
import dynamic from "next/dynamic";

// slug → the tool's working interface. Each entry is loaded only on its own
// page (next/dynamic), so one tool's code never slows down another's.
//
// A tool needs an entry here (or a "page" kind in the catalog) and
// `ready: true` in lib/tools/catalog.ts before it can be switched on.

type ToolUi = ComponentType<{ slug: string }>;

// Next.js needs the options written inline in every dynamic() call.
const loading = () => <div className="glass-strong h-[26rem] animate-pulse rounded-[2rem]" aria-hidden="true" />;

export const TOOL_INTERFACES: Record<string, ToolUi> = {
  // Calculate and convert
  "age-calculator": dynamic(() => import("./calculators/AgeCalculator"), { loading }) as ToolUi,
  "percentage-calculator": dynamic(() => import("./calculators/PercentageCalculator"), { loading }) as ToolUi,
  "gpa-calculator": dynamic(() => import("./calculators/GpaCalculator"), { loading }) as ToolUi,
  "cgpa-calculator": dynamic(() => import("./calculators/CgpaCalculator"), { loading }) as ToolUi,
  "discount-calculator": dynamic(() => import("./calculators/DiscountCalculator"), { loading }) as ToolUi,
  "salary-calculator": dynamic(() => import("./calculators/SalaryCalculator"), { loading }) as ToolUi,
  "loan-calculator": dynamic(() => import("./calculators/LoanCalculator"), { loading }) as ToolUi,
  "profit-loss-calculator": dynamic(() => import("./calculators/ProfitLossCalculator"), { loading }) as ToolUi,
  "length-converter": dynamic(() => import("./calculators/converters").then((m) => m.LengthConverter), { loading }) as ToolUi,
  "weight-converter": dynamic(() => import("./calculators/converters").then((m) => m.WeightConverter), { loading }) as ToolUi,
  "temperature-converter": dynamic(() => import("./calculators/converters").then((m) => m.TemperatureConverter), { loading }) as ToolUi,
  "data-storage-converter": dynamic(() => import("./calculators/converters").then((m) => m.DataStorageConverter), { loading }) as ToolUi,
};
