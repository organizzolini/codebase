import type { EventGroupLevelInput } from "../../../../../calendar-frame/events-api.types";
import type { LayoutName } from "../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * The layout a grouping reads.
 */
export interface UseGroupQueryOptions {
  /**
   * Limits it to this layout's groups; the whole link when absent.
   */
  layout?: LayoutName | undefined;
}

/**
 * The link's grouping, with the handlers that write or clear it.
 */
export interface UseGroupQueryResult {
  /** Whether the link names no grouping the layout offers. */
  isDefault: boolean;
  /** Writes a grouping. */
  onChange: (grouping: readonly EventGroupLevelInput[]) => void;
  /** Clears the grouping to the default. */
  onReset: () => void;
  /** The grouping levels the link names, none by default. */
  value: readonly EventGroupLevelInput[];
}
