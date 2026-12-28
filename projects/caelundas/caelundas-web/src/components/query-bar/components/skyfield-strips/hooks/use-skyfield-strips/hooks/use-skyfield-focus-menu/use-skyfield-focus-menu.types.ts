import type { UseSkyfieldTargetLinksResult } from "../../../../../../../skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.types";
import type { SkyfieldTarget } from "../../../../../../../skyfield/hooks/use-skyfield-target/use-skyfield-target.types";
import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldDetailsSnapshot,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🏷️ Types

/** What the Focus menu writes and names targets with. */
export type FocusMenuLinks = Pick<
  UseSkyfieldTargetLinksResult,
  "formatSkyfieldTarget" | "nameSkyfieldTarget"
>;

/** What the Focus menu is built from. */
export interface UseSkyfieldFocusMenuParameters {
  almanac: Readonly<SkyfieldAlmanacSnapshot>;
  /** Whether constellation figures are drawn. */
  lines: boolean;
  loaded: Readonly<SkyfieldDetailsSnapshot>;
  target: SkyfieldTarget | undefined;
}

/**
 * What useSkyfieldFocusMenu returns.
 */
export interface UseSkyfieldFocusMenuResult {
  /**
   * The details as drawn.
   */
  details: Readonly<SkyfieldDetailsSnapshot>;
  /**
   * The Focus menu's rows.
   */
  items: QueryMenuNode[];
}
