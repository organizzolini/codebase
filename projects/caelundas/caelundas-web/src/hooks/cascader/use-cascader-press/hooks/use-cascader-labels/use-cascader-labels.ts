import { createElement, useMemo } from "react";

import {
  FACET_LIST_MAX_HEIGHT,
  LABELS,
  NOTHING,
  UNSELECTABLE_CLASS_NAME,
} from "../../../../../components/calendar-query/query-cascader/query-cascader.constants";
import { useQueryCascader } from "../../../use-query-cascader/use-query-cascader";

import type { PickModel } from "../../../../../components/calendar-query/query-cascader/query-cascader.types";
import type { UseCascaderLabelsResult } from "./use-cascader-labels.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Holds toSharedProperties, toRowLabel.
 */
export function useCascaderLabels(): UseCascaderLabelsResult {
  // 🪝 Hooks
  const { resolveExpansion } = useQueryCascader();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The properties every cascader of the list shares: its expansion, its search.
     */
    const toSharedProperties = (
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
    ): {
      indicator: boolean;
      inline: true;
      inputValue: string;
      labels: typeof LABELS;
      maxHeight: string;
      onInputValueChange: (query: string) => void;
      onOpenChange: () => void;
      open: true;
      searchScope: "deep";
    } & ReturnType<typeof resolveExpansion> => {
      return {
        ...resolveExpansion(context.mode, context),
        indicator: context.indicator,
        inline: true,
        inputValue: context.query,
        labels: LABELS,
        maxHeight: FACET_LIST_MAX_HEIGHT,
        onInputValueChange: context.setQuery,
        onOpenChange: NOTHING,
        open: true,
        searchScope: "deep",
      };
    };
    /**
     * The label of each disabled row, grayed and `aria-disabled`.
     */
    const toRowLabel = (
      model: PickModel,
    ): ((node: CascaderNode) => ReactNode) => {
      return (node) =>
        model.isOffered(node)
          ? undefined
          : createElement(
              "span",
              {
                "aria-disabled": true,
                className: `${UNSELECTABLE_CLASS_NAME} flex w-full min-w-0 flex-col items-start gap-0.5`,
                "data-slot": "unselectable-label",
              },
              createElement(
                "span",
                { className: "w-full truncate text-start" },
                node.label,
              ),
              node.description === undefined
                ? null
                : createElement(
                    "span",
                    {
                      className:
                        "text-muted-foreground w-full truncate text-start text-xs",
                      "data-slot": "cascader-item-description",
                    },
                    node.description,
                  ),
            );
    };

    return { toRowLabel, toSharedProperties };
  }, [resolveExpansion]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
