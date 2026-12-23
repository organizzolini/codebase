import type { QueryMenuEllipsis } from "../../../../query-menu-tree.types";
import type { KeyboardEvent } from "react";

// 🏷️ Types

/** What a key press is read for. */
export type MenuKeyEvent = Pick<
  KeyboardEvent,
  "key" | "preventDefault" | "shiftKey"
>;

/** A row's ellipsis menu: whether it has one and it is open. */
export interface UseQueryOptionEllipsisResult {
  /** What the menu shares, when the row draws one. */
  ellipsis: QueryMenuEllipsis | undefined;
  isOpen: boolean;
  /** Opens the menu on its keys, saying whether the key was one. */
  openFromKey: (event: MenuKeyEvent) => boolean;
  setOpen: (open: boolean) => void;
}
