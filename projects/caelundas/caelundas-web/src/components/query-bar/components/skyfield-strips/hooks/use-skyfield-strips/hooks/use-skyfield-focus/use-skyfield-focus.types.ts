import type { UseSkyfieldTargetResult } from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/use-skyfield-target.types";
import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldDetailsSnapshot,
} from "../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield/skyfield.types";
import type { QueryMenuNode, QueryStripModel } from "@codebase/presentation";

// 🏷️ Types

/** What leaves a target unseen. */
export type SkyfieldHiddenReason = "filter" | "sky";

/** Inputs for the Focus strip. */
export interface UseSkyfieldFocusParameters extends Readonly<UseSkyfieldTargetResult> {
  almanac: Readonly<SkyfieldAlmanacSnapshot>;
  details: Readonly<SkyfieldDetailsSnapshot>;
  /** The menu's rows, built by the caller. */
  items: readonly QueryMenuNode[];
}

/** The Focus strip model. */
export interface UseSkyfieldFocusResult {
  focus: QueryStripModel;
}
