import { createElement, useMemo } from "react";

import { TagLead } from "../../../../../components/calendar-events/tag-lead/tag-lead";
import { TAG_FIELD_PREFIX } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { SHARED_SEPARATOR } from "../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.constants";

import type {
  EventFacetValue,
  OfferedValue,
  TagMenuFlag,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { TagItemRow } from "../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type { EventGroupField } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupCandidatesResult } from "./use-group-candidates.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Holds toTagItemRows, toFieldItem, pickCandidates.
 */
export function useGroupCandidates(): UseGroupCandidatesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Each offered tag as a row at its depth. */
    const toTagItemRows = (
      offered: readonly OfferedValue[],
      descriptions: readonly string[],
      shared: boolean,
    ): TagItemRow[] => {
      const rows: TagItemRow[] = [];

      for (const [index, { folder, value }] of offered.entries()) {
        const isShared = shared && (value.alsoUnder ?? []).length > 0;

        rows.push({
          depth: value.depth,
          id: value.id,
          node: {
            ...(folder ? { data: { folder: true } } : {}),
            description: descriptions[index] ?? "",
            icon: createElement(TagLead, {
              icon: value.icon ?? undefined,
              id: value.id,
              label: value.name,
            }),
            keywords: [value.name, value.path],
            label: value.name,
            value: isShared
              ? `${value.id}${SHARED_SEPARATOR}${value.path}`
              : value.id,
          },
        });
      }

      return rows;
    };
    /** One tag root's row: its tags beneath it. */
    const toFieldItem = (
      field: EventGroupField,
      children: readonly CascaderNode[],
      flag: TagMenuFlag,
    ): CascaderNode | undefined => {
      const offered = field.menus[flag];

      if (
        field.id.startsWith(TAG_FIELD_PREFIX) &&
        !offered &&
        children.length === 0
      ) {
        return undefined;
      }

      return {
        ...(children.length === 0 ? {} : { children: [...children] }),
        ...(offered ? {} : { data: { folder: true } }),
        description: field.description,
        ...(field.icon === undefined ? {} : { icon: field.icon }),
        keywords: [field.label],
        label: field.menuLabel ?? field.label,
        value: field.id,
      };
    };
    /** The tags a menu may list: all, or those with tags beneath. */
    const pickCandidates = (
      values: readonly EventFacetValue[],
      leaves: boolean,
    ): EventFacetValue[] => {
      const candidates: EventFacetValue[] = [];

      for (const [index, value] of values.entries()) {
        if (leaves || (values[index + 1]?.depth ?? 0) > value.depth) {
          candidates.push(value);
        }
      }

      return candidates;
    };

    return { pickCandidates, toFieldItem, toTagItemRows };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
