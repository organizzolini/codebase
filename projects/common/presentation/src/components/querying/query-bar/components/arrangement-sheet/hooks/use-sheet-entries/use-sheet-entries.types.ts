import type { UseQueryCatalogResult } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type {
  QueryBarIcons,
  QueryCatalog,
  QueryState,
} from "../../../../query-bar.types";
import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";
import type { SelectChoices } from "../../../presentation-strips/components/select-strip/select-strip.types";
import type { QuerySheetEntry } from "../../../query-sheet/query-sheet.types";
import type { SheetSettingName } from "../../arrangement-sheet.types";
import type { ReactNode } from "react";

// 🏷️ Types

/** The sheet's closing words and rows. */
export interface UseSheetEntriesResult {
  toCloseLabel: (
    options: QueryState,
    total: number | undefined,
  ) => string | undefined;
  toSheetEntries: (
    options: Readonly<{
      catalog: QueryCatalog;
      /** What the Select strip offers, by `useSelectMenu`. */
      choices: SelectChoices | undefined;
      /** The strips the page does not draw. */
      hidden?: readonly string[] | undefined;
      /** Each strip's icon; none draws none. */
      icons?: QueryBarIcons | undefined;
      nameOf: UseQueryCatalogResult["nameOf"];
      value: QueryState;
      view: string;
    }>,
    render: (setting: SheetSettingName) => ReactNode,
  ) => QuerySheetEntry[];
  toStrips: (hidden: readonly string[]) => AttributeStrip[];
}
