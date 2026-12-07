// 🏷️ Types

import type { CascaderNode } from "@codebase/presentation";

/** The list a chip's menu opens, its chip's rows ticked. */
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
  relationSelection?:
    | undefined
    | { onValueChange: (value: string[]) => void; value: readonly string[] };
  selectable?: ((node: CascaderNode) => boolean) | undefined;
  value: readonly string[];
  verb?: string | undefined;
}
