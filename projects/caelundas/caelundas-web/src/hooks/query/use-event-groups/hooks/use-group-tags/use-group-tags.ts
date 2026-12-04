import { createElement, useMemo } from "react";

import { TagLead } from "../../../../../components/calendar-events/tag-lead/tag-lead";

import { useRowPick } from "./hooks/use-row-pick/use-row-pick";
import { useTagCount } from "./hooks/use-tag-count/use-tag-count";

import type { EventFacetValue } from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventGroupField,
  TagSummary,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupTagsResult } from "./use-group-tags.types";

// 🧩 Hook

/**
 * Lists and sums up the tags a group field offers.
 */
export function useGroupTags(): UseGroupTagsResult {
  // 🪝 Hooks

  const { countTags, listChildTags, listLeafIds, pluralize } = useTagCount();

  const { findCommonPath, pickShortestRows, splitRows } = useRowPick();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * What a chip says of several tags: parents by name.
     */
    const labelRows = (
      field: Pick<EventGroupField, "label" | "values">,
      rows: readonly EventFacetValue[],
    ): string => {
      const { leaves, parents } = splitRows(
        rows,
        new Set(listLeafIds(field.values, "")),
      );
      const [only] = leaves;

      if (only === undefined) {
        return parents.join(", ");
      }

      if (leaves.length === 1) {
        return [...parents, only.name].join(", ");
      }

      const above = findCommonPath(leaves).join(" / ");
      const parent = field.values.find((value) => value.path === above);
      const count = countTags(
        leaves.length,
        listLeafIds(field.values, above).length,
      );

      return [
        ...parents,
        `${count} ${pluralize(parent?.name ?? field.label)}`,
      ].join(", ");
    };
    /**
     * What a chip says of a level's tags: one name.
     */
    const summarizeTags = (
      field: Pick<EventGroupField, "icon" | "label" | "nodes" | "values">,
      ids: readonly string[],
    ): TagSummary => {
      const rows = pickShortestRows(field.values, ids);
      const names = rows.map((row) => row.name);
      const [only] = rows;

      if (only !== undefined && rows.length === 1) {
        return {
          icon: createElement(TagLead, {
            icon: only.icon ?? undefined,
            id: only.id,
            label: only.name,
          }),
          label: only.name,
          names,
        };
      }

      const above = findCommonPath(rows).join(" / ");
      const parent = field.values.find((value) => value.path === above);

      return {
        icon:
          parent === undefined
            ? field.icon
            : field.nodes.find((node) => node.id === parent.id)?.icon,
        label: labelRows(field, rows),
        names,
      };
    };

    return { listChildTags, listLeafIds, pluralize, summarizeTags };
  }, [
    pickShortestRows,
    findCommonPath,
    splitRows,
    listLeafIds,
    countTags,
    pluralize,
    listChildTags,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
