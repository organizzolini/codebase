import type { LayoutName } from "../../../../layout/use-layout-params/layout-names.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * The layout shown, and the zone its calendar reads.
 */
export interface UseLayoutStripProperties {
  layout: LayoutName;
  timeZone: string;
}

/**
 * The Layout strip's rows, what is ticked and open, and its handlers.
 */
export interface UseLayoutStripResult {
  /**
   * The branches open: those the user opened, and the forced ones.
   */
  expanded: string[];
  handleExpandedChange: (next: string[]) => void;
  handleValueChange: (next: string[]) => void;
  items: CascaderNode[];
  /**
   * Whether a row can be picked.
   */
  selectable: () => boolean;
  value: string[];
}
