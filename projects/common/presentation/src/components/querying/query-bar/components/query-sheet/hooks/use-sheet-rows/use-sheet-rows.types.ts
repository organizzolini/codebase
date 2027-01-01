import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryBarIcons } from "../../../../query-bar.types";
import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";
import type { QuerySheetEntry, QuerySheetRow } from "../../query-sheet.types";

// 🏷️ Types

/** The strips and entries to put in order, and what they count. */
export interface SheetRowsOptions {
  entries: readonly QuerySheetEntry[];
  icons: QueryBarIcons;
  query: QueryState;
  strips: readonly AttributeStrip[];
}

/** Puts every strip in one order. */
export interface UseSheetRowsResult {
  toRows: (options: Readonly<SheetRowsOptions>) => QuerySheetRow[];
}
