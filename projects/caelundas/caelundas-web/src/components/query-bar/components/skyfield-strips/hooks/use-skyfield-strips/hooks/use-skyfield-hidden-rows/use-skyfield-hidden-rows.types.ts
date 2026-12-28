import type { SkyfieldTarget } from "../../../../../../../skyfield/hooks/use-skyfield-target/use-skyfield-target.types";
import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldDetailsSnapshot,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { SkyfieldHiddenReason } from "../use-skyfield-focus/use-skyfield-focus.types";
import type { QueryMenuNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What useSkyfieldHiddenRows returns.
 */
export interface UseSkyfieldHiddenRowsResult {
  /**
   * Why a target is unseen.
   */
  findSkyfieldHiddenReason: (
    target: SkyfieldTarget | undefined,
    loaded: Readonly<{
      almanac: Readonly<SkyfieldAlmanacSnapshot>;
      details: Readonly<SkyfieldDetailsSnapshot>;
    }>,
  ) => SkyfieldHiddenReason | undefined;
  /**
   * Says why hidden rows are.
   */
  markHiddenSkyfieldRows: (
    items: QueryMenuNode[],
    context: Readonly<{
      almanac: Readonly<SkyfieldAlmanacSnapshot>;
      details: Readonly<SkyfieldDetailsSnapshot>;
      target: SkyfieldTarget | undefined;
    }>,
  ) => QueryMenuNode[];
}
