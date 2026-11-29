import type { ComponentType } from "react";

// slug → the tool's working interface. Each entry is loaded only on its own
// page (next/dynamic), so one tool's code never slows down another's.
//
//   "age-calculator": dynamic(() => import("./calculators/AgeCalculator")),
//
// A tool needs an entry here (or a "page" kind in the catalog) and
// `ready: true` in lib/tools/catalog.ts before it can be switched on.

export const TOOL_INTERFACES: Record<string, ComponentType<{ slug: string }>> = {};
