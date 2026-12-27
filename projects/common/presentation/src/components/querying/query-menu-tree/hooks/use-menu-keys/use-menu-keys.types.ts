import type {
  Modifiers,
  QueryMenuKeyAction,
  QueryMenuRow,
} from "../../query-menu-tree.types";

// 🏷️ Types

/** A row's keys and presses. */
export interface UseMenuKeysResult {
  isModified: (event: Readonly<Modifiers>) => boolean;
  pressInputOrLink: (
    element: Element,
    row: QueryMenuRow,
    event: Readonly<Modifiers>,
  ) => boolean;
  readKey: (
    key: string,
    rows: readonly QueryMenuRow[],
    index: number,
  ) => QueryMenuKeyAction | undefined;
}
