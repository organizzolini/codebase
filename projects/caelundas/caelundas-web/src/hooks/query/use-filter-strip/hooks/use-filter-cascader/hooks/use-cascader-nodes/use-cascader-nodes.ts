import { useMemo } from "react";

import { OPTION_DEPTH } from "../../../../../../../components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.constants";
import { TAG_FOLDER } from "../../../../../../../components/calendar-query/filter-tag-editor/filter-tag-editor.constants";

import type { EventFilterField } from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type {
  UseCascaderNodesProperties,
  UseCascaderNodesResult,
} from "./use-cascader-nodes.types";
import type { CascaderNode, FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Nests filter options into cascader nodes.
 */
export function useCascaderNodes(
  properties: Readonly<UseCascaderNodesProperties>,
): UseCascaderNodesResult {
  // 🪝 Hooks
  const { describeTagOption, toRowValue } = properties;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * One option as a node: its note and count beneath its name.
     */
    const toCascaderNode = (
      field: EventFilterField,
      option: FilterOption,
    ): CascaderNode => {
      const description = describeTagOption(option) ?? option.description;
      const isFolder = TAG_FOLDER.safeParse(option.data).data?.folder === true;

      return {
        ...(isFolder ? { data: { folder: true } } : {}),
        ...(description === undefined ? {} : { description }),
        ...(option.icon === undefined ? {} : { icon: option.icon }),
        ...(option.keywords === undefined ? {} : { keywords: option.keywords }),
        label: option.label,
        value: toRowValue(field, option),
      };
    };
    /**
     * A field's values as nodes, nested by depth where they carry one.
     */
    const nestOptions = (
      field: EventFilterField,
      options: readonly FilterOption[],
    ): CascaderNode[] => {
      const roots: CascaderNode[] = [];
      // The last node seen at each depth, which the next one deeper joins.
      const parents: CascaderNode[] = [];

      for (const option of options) {
        const depth = OPTION_DEPTH.safeParse(option.data).data?.depth ?? 0;
        const node = toCascaderNode(field, option);
        const parent = parents[depth - 1];

        if (parent === undefined) {
          roots.push(node);
        } else {
          parent.children = [...(parent.children ?? []), node];
        }

        parents[depth] = node;
        parents.length = depth + 1;
      }

      return roots;
    };

    return { nestOptions };
  }, [describeTagOption, toRowValue]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
