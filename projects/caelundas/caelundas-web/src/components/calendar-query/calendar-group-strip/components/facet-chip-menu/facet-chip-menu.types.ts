// 🏷️ Types

import type { CascaderNode } from "@codebase/presentation";

/** The whole list a chip's menu opens, with the one row its chip stands for picked. */
export interface FacetMenu {
  /**
   * The values of the branches open at first, as the strip's own list opens them.
   */
  defaultExpanded?: readonly string[] | undefined;
  items: readonly CascaderNode[];
  onValueChange: (value: string[]) => void;
  selectable?: ((node: CascaderNode) => boolean) | undefined;
  value: readonly string[];
}
