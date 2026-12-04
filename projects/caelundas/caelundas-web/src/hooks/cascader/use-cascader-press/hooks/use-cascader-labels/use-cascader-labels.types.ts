import type { LABELS } from "../../../../../components/calendar-query/query-cascader/query-cascader.constants";
import type { PickModel } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UseQueryCascaderResult } from "../../../use-query-cascader/use-query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🏷️ Types

/**
 * Holds toSharedProperties, toRowLabel.
 */
export interface UseCascaderLabelsResult {
  /**
   * The label of each disabled row, grayed and `aria-disabled`.
   */
  toRowLabel: (model: PickModel) => (node: CascaderNode) => ReactNode;
  /**
   * The properties every cascader of the list shares: its expansion, its search.
   */
  toSharedProperties: (
    context: Readonly<{
      current: readonly string[];
      defaultExpanded: readonly string[] | undefined;
      expanded: readonly string[] | undefined;
      indicator: boolean;
      mode: "columns" | "drill" | "tree";
      onExpandedChange: ((expanded: string[]) => void) | undefined;
      query: string;
      setQuery: (query: string) => void;
      update: (expanded: string[]) => void;
    }>,
  ) => {
    indicator: boolean;
    inline: true;
    inputValue: string;
    labels: typeof LABELS;
    maxHeight: string;
    onInputValueChange: (query: string) => void;
    onOpenChange: () => void;
    open: true;
    searchScope: "deep";
  } & ReturnType<UseQueryCascaderResult["resolveExpansion"]>;
  // TODO: Declare what the hook returns.
}
