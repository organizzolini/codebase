import type {
  AnyCatalogStripProperties,
  AnyQueryCatalog,
  QueryAttribute,
  QueryAttributeRow,
} from "../../../../../../query-bar.types";
import type { SelectChoices, SelectMenu } from "../../select-strip.types";

// 🏷️ Types

/** DOCT:use-select-menu */
export interface UseSelectMenuResult {
  toOptionChoices: (
    attributes: readonly QueryAttribute[],
    rows: readonly QueryAttributeRow[],
  ) => SelectChoices;
  toSelectMenu: (
    options: Readonly<
      Pick<AnyCatalogStripProperties, "catalog" | "onChange" | "value">
    >,
    choices: SelectChoices,
  ) => SelectMenu;
  toSharedChoices: (catalog: AnyQueryCatalog) => SelectChoices | undefined;
}
