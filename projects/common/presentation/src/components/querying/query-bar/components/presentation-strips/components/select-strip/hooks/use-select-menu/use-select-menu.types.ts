import type { UseQueryCatalogResult } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog.types";
import type { UseMenuNodesResult } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.types";
import type {
  QueryBarStripProperties,
  QueryCatalog,
} from "../../../../../../query-bar.types";
import type { Attribute } from "../../../../../attribute-menu/attribute-menu.types";
import type { UseAttributeIndexResult } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type { SelectChoices, SelectMenu } from "../../select-strip.types";

// 🏷️ Types

/** The Select menu's builders. */
export interface UseSelectMenuResult {
  toReferences: (
    attribute: Attribute,
  ) => { href: string; label: string; spoken: string }[];
  toSelectMenu: (
    options: Readonly<
      Pick<QueryBarStripProperties, "catalog" | "onChange" | "value"> & {
        findOption: UseQueryCatalogResult["findOption"];
        toNodes: UseMenuNodesResult["toNodes"];
      }
    >,
    choices: SelectChoices,
  ) => SelectMenu;
  toSharedChoices: (
    catalog: QueryCatalog,
    toChildren: UseAttributeIndexResult["toChildren"],
  ) => SelectChoices;
}
