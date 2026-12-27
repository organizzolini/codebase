import type { UseMenuNodesResult } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.types";
import type { QueryBarStripProperties } from "../../../../../../query-bar.types";
import type { SelectChoices, SelectMenu } from "../../select-strip.types";

// 🏷️ Types

/** The Select menu's builders. */
export interface UseSelectMenuResult {
  toSelectMenu: (
    options: Readonly<
      Pick<QueryBarStripProperties, "catalog" | "onChange" | "value"> & {
        toNodes: UseMenuNodesResult["toNodes"];
      }
    >,
    choices: SelectChoices,
  ) => SelectMenu;
}
