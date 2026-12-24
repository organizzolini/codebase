import type { EventGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

// 🌎 Public Functions

/**
 * The grouping with a pick made the innermost level: a value takes its field's other values along, and replaces the field itself.
 */
export function moveToEnd(
  grouping: EventGrouping,
  id: string,
  fields: readonly EventGroupField[],
): EventGrouping {
  const field = fields.find(
    ({ id: fieldId, values }) =>
      fieldId === id || values.some((value) => value.id === id),
  );
  const values = new Set(field?.values.map((value) => value.id));
  const taken = new Set([field?.id, id, ...values]);
  const kept = grouping
    .map((level) => level.filter((slug) => !taken.has(slug)))
    .filter((level) => level.length > 0);
  const picks = values.has(id)
    ? grouping.flat().filter((slug) => slug !== id && values.has(slug))
    : [];

  return [...kept, [...new Set(picks), id]];
}

// 🔏 Private Functions
