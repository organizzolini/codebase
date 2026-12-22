import type { UseSkyfieldTargetResult } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/use-skyfield-target.types";
import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldNamedStar,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { QueryStripModel } from "../../../../../query-strip/query-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/** Inputs for the Focus strip. */
export interface UseSkyfieldFocusParameters extends Readonly<UseSkyfieldTargetResult> {
  almanac: Readonly<SkyfieldAlmanacSnapshot>;
  /** The menu's rows, built by the caller. */
  items: readonly CascaderNode[];
  namedStars: readonly SkyfieldNamedStar[];
}

/** The Focus strip model. */
export interface UseSkyfieldFocusResult {
  focus: QueryStripModel;
}
