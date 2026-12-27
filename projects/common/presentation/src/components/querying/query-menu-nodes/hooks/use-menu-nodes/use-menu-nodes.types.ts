import type { QueryCatalogNodeOption } from "../../../query-bar/query-bar.types";
import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryMenuModel } from "../../../query-strip/query-strip.types";

// 🏷️ Types

/** The builders of menu rows. */
export interface UseMenuNodesResult {
  splitCallerValues: (
    values: readonly string[],
  ) => Record<"catalog" | "own", string[]>;
  toCallerMenu: (
    catalog: Readonly<{
      items: readonly QueryMenuNode[];
      onChange: (next: string[], toggled: string[]) => void;
      value: readonly string[];
    }>,
    caller: Readonly<{
      items: readonly QueryMenuNode[];
      onPick: ((values: readonly string[]) => void) | undefined;
      picked: readonly string[];
    }>,
  ) => Pick<QueryMenuModel, "items" | "onValueChange" | "value">;
  toNodes: (
    options: readonly QueryCatalogNodeOption[],
    prefix?: string,
  ) => QueryMenuNode[];
  toReplaceMenu: (
    items: readonly QueryMenuNode[],
    picks: Readonly<{
      current: string;
      picked: readonly string[];
    }>,
    onReplace: (next: string) => void,
  ) => QueryMenuModel;
  toSingle: (onPick: (value: string) => void) => (values: string[]) => void;
}
