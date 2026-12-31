import type {
  Modifiers,
  QueryMenuColumnAction,
  QueryMenuKeyAction,
  QueryMenuRow,
} from "../../query-menu-tree.types";
import type { UseMenuValuesResult } from "../use-menu-values/use-menu-values.types";

// 🏷️ Types

/** A row's keys and presses. */
export interface UseMenuKeysResult {
  isModified: (event: Readonly<Modifiers>) => boolean;
  pressInputOrLink: (
    element: Element,
    row: QueryMenuRow,
    event: Readonly<Modifiers>,
  ) => boolean;
  readColumnKey: (
    key: string,
    rows: readonly QueryMenuRow[],
    row: Readonly<{
      hasBox: UseMenuValuesResult["hasBox"];
      row: QueryMenuRow;
    }>,
  ) => QueryMenuColumnAction | undefined;
  readKey: (
    key: string,
    rows: readonly QueryMenuRow[],
    row: Readonly<{ at: number; hasBox: UseMenuValuesResult["hasBox"] }>,
  ) => QueryMenuKeyAction | undefined;
}
