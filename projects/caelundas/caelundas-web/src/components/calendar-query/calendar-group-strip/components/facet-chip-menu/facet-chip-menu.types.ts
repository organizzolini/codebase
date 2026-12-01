// 🏷️ Types

import type { CascaderNode } from "@codebase/presentation";

/** The whole list a chip's menu opens, with the rows its chip stands for ticked. */
export interface FacetMenu {
  /**
   * The values of the branches open at first, as the strip's own list opens them.
   */
  defaultExpanded?: readonly string[] | undefined;
  items: readonly CascaderNode[];
  /**
   * Whether the list ticks several tags, with a box on every branch, or else picks one row, with round radios.
   */
  many?: boolean | undefined;
  onValueChange: (value: string[]) => void;
  selectable?: ((node: CascaderNode) => boolean) | undefined;
  value: readonly string[];
}
