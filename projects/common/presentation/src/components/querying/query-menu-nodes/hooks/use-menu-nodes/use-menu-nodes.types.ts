import type {
  QueryAttribute,
  QueryAttributeRow,
  QueryCatalogNodeOption,
} from "../../../query-bar/query-bar.types";
import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryMenuModel } from "../../../query-strip/query-strip.types";

// 🏷️ Types

/** DOCT:use-menu-nodes */
export interface UseMenuNodesResult {
  splitCallerValues: (
    values: readonly string[],
  ) => Record<"catalog" | "own", string[]>;
  toAttributeTree: <T extends QueryAttributeRow>(
    all: readonly T[],
    strip: "group" | "select" | "sort",
    prefix?: string,
  ) => { nodes: QueryMenuNode[]; rows: T[] };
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
  toGroupRows: (
    attributes: readonly QueryAttribute[],
    checkable: boolean,
    failedAttributes?: readonly string[],
  ) => QueryAttributeRow[];
  toLoadStatus: (
    attribute: QueryAttribute | undefined,
    failedAttributes: readonly string[],
  ) => string | undefined;
  toNodes: (
    options: readonly QueryCatalogNodeOption[],
    prefix?: string,
  ) => QueryMenuNode[];
  toPlainWhenFlat: (node: QueryMenuNode) => QueryMenuNode;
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
