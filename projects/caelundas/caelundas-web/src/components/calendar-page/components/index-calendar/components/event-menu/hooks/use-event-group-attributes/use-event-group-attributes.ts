import { createElement } from "react";

import { NAME_SEPARATOR } from "../../../../../../../calendar-frame/events-api.constants";
import { AttributeLead } from "../../../attribute-lead/attribute-lead";

import type {
  AttributeSummary,
  EventGroupField,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { UseEventGroupAttributesResult } from "./use-event-group-attributes.types";

// 🧩 Hook

/**
 * Gives the attribute helpers of a grouping: what a facet says of the values it picks.
 */
export function useEventGroupAttributes(): UseEventGroupAttributesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    pluralize,
    summarizeAttributes,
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
function summarizeAttributes(
  field: Pick<EventGroupField, "icon" | "label" | "values">,
  ids: readonly string[],
): AttributeSummary | undefined {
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
        icon: createElement(AttributeLead, {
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
