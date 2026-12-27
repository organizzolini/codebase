import type {
  QueryBarStripProperties,
  QueryCatalog,
} from "../../../../../../query-bar.types";
import type { SelectChoices, SelectMenu } from "../../select-strip.types";

// 🏷️ Types

/** The Select menu's builders. */
export interface UseSelectMenuResult {
  toSelectMenu: (
    options: Readonly<
      Pick<QueryBarStripProperties, "catalog" | "onChange" | "value">
    >,
    choices: SelectChoices,
  ) => SelectMenu;
  toSharedChoices: (catalog: QueryCatalog) => SelectChoices;
}
