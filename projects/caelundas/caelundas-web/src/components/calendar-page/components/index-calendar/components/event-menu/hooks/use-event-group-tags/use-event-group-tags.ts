import { createElement } from "react";

import { NAME_SEPARATOR } from "../../../../../../../calendar-frame/events-api.constants";
import { TagLead } from "../../../tag-lead/tag-lead";

import type {
  EventGroupField,
  TagSummary,
} from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { UseEventGroupTagsResult } from "./use-event-group-tags.types";

// 🧩 Hook

/**
 * Gives the tag helpers of a grouping: what a facet says of the values it picks.
 */
export function useEventGroupTags(): UseEventGroupTagsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    pluralize,
    summarizeTags,
  };
}

// 🔏 Private Functions

/**
 * A word in the plural: a consonant and y become ies, any other word takes an s.
 */
function pluralize(word: string): string {
  return /[b-df-hj-np-tv-z]y$/i.test(word)
    ? `${word.slice(0, -1)}ies`
    : `${word}s`;
}

/**
 * One value by name and symbol; several as a count of the field's plural, under its icon.
 */
function summarizeTags(
  field: Pick<EventGroupField, "icon" | "label" | "values">,
  ids: readonly string[],
): TagSummary | undefined {
  const rows: EventGroupField["values"][number][] = [];
  const names: string[] = [];

  // A loop rather than callbacks keeps the call stacks shallow.
  for (const value of field.values) {
    if (ids.includes(value.id)) {
      rows.push(value);
      names.push(value.name);
    }
  }

  const [only] = rows;

  if (only === undefined) {
    return undefined;
  }

  return rows.length === 1
    ? {
        icon: createElement(TagLead, {
          icon: only.icon ?? undefined,
          id: only.id,
          label: `${field.label}${NAME_SEPARATOR}${only.name}`,
        }),
        label: only.name,
        names,
      }
    : {
        icon: field.icon,
        label: `${String(rows.length)} of ${String(field.values.length)} ${pluralize(field.label)}`,
        names,
      };
}
