import type {
  AttributeCatalog,
  QueryState,
} from "../../../../../../query-bar.types";
import type { SelectChoices } from "../../../../../presentation-strips/components/select-strip/select-strip.types";
import type { QuerySheetEntry } from "../../../../../query-sheet/query-sheet.types";
import type { SheetSettingName } from "../../arrangement-sheet.types";
import type { ReactNode } from "react";

// 🏷️ Types

/** The sheet's closing words and rows. */
export interface UseSheetEntriesResult {
  toCloseLabel: (
    { grouping, viewing }: QueryState,
    total: number | undefined,
  ) => string | undefined;
  toSheetEntries: (
    {
      catalog,
      choices,
      value,
      view,
    }: Readonly<{
      catalog: AttributeCatalog;
      /** What the Select strip offers, by `toSharedChoices`. */
      choices: SelectChoices | undefined;
      value: QueryState;
      view: string;
    }>,
    render: (setting: SheetSettingName) => ReactNode,
  ) => QuerySheetEntry[];
}
