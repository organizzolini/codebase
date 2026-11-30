// 🏷️ Types

import type { CascaderNode } from "@codebase/presentation";

/** The tags a chip's menu lists and picks. */
export interface FacetMenu {
  items: readonly CascaderNode[];
  onValueChange: (value: string[]) => void;
  selectable?: ((node: CascaderNode) => boolean) | undefined;
  value: readonly string[];
}
