import type { QueryMenuEllipsis } from "../../../../query-menu-tree.types";
import type { KeyboardEvent } from "react";

// 🏷️ Types

/** A row's ellipsis menu: whether it has one and it is open. */
export interface UseQueryOptionEllipsisResult {
  /** What the menu shares, when the row draws one. */
  ellipsis: QueryMenuEllipsis | undefined;
  isOpen: boolean;
  /** Opens the menu on its keys, saying whether the key was one. */
  openFromKey: (event: KeyboardEvent) => boolean;
  setOpen: (open: boolean) => void;
}
