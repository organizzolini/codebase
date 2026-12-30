import type { TimelineScale } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { LayoutTimelineSkeletonRow } from "./layout-timeline-skeleton.types";

// 🔐 Private Constants

const ROW_COUNT = 24;

const SHAPES = [
  { bar: "w-1/3 ms-[5%]", depth: 0, width: "w-20" },
  { bar: "w-1/4 ms-[30%]", depth: 1, width: "w-24" },
  { bar: "w-2/5 ms-[10%]", depth: 2, width: "w-24" },
  { bar: "w-1/5 ms-[55%]", depth: 3, width: "w-28" },
  { bar: "w-1/3 ms-[20%]", depth: 3, width: "w-24" },
  { bar: "w-1/4 ms-[45%]", depth: 3, width: "w-24" },
  { bar: "w-1/2 ms-[8%]", depth: 3, width: "w-28" },
  { bar: "w-1/5 ms-[65%]", depth: 0, width: "w-20" },
] as const;

// 🔑 Public Constants

/**
 * How far a group's pill indents per level, in rem.
 */
export const INDENT_REM = 0.75;

/**
 * Group rows of varied depth, each with a bar in time.
 */
export const TIMELINE_ROWS: readonly LayoutTimelineSkeletonRow[] = Array.from(
  { length: ROW_COUNT },
  (_, index) => SHAPES[index % SHAPES.length] ?? SHAPES[0],
);

/**
 * How many days the time scale names.
 */
export const SCALE_COUNT = 14;

/**
 * Each scale's header height and rows above its dates.
 */
export const SCALE_HEADERS: Readonly<
  Record<TimelineScale, { height: string; periods: readonly string[] }>
> = {
  day: { height: "h-16", periods: ["w-28"] },
  month: { height: "h-24", periods: ["w-28", "w-32"] },
  week: { height: "h-24", periods: ["w-28", "w-32"] },
  year: { height: "h-32", periods: ["w-12", "w-16", "w-20"] },
};
