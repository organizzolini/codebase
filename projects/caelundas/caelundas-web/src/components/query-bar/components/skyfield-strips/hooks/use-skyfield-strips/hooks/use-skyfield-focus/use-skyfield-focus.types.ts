import type { UseSkyfieldFramingResult } from "../../../../../../../skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.types";
import type { UseSkyfieldTargetLinksResult } from "../../../../../../../skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.types";
import type { UseSkyfieldTargetResult } from "../../../../../../../skyfield/hooks/use-skyfield-target/use-skyfield-target.types";
import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldDetailsSnapshot,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { QueryMenuNode, QueryStripModel } from "@codebase/presentation";

// 🏷️ Types

/** What the Focus menu writes, names and reads targets with. */
export type FocusMenuTools = Pick<
  UseSkyfieldFramingResult,
  "listTargetBodySlugs"
> &
  Pick<
    UseSkyfieldTargetLinksResult,
    "formatSkyfieldTarget" | "nameSkyfieldTarget"
  >;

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
