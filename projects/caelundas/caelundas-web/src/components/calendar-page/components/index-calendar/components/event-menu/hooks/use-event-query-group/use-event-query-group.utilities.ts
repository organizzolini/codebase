import type { LevelsGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

// 🌎 Public Functions

/**
 * The grouping with a pick made the innermost level: a value takes its field's other headings along, and a field replaces them.
 */
export function moveToEnd(
  { filters = [], levels }: LevelsGrouping,
  id: string,
  fields: readonly EventGroupField[],
): LevelsGrouping {
  const level = toPickLevel(id, fields);
  const prefix = `${level}/`;
  const others = filters.filter((filter) => !filter.startsWith(prefix));
  const picks =
    level === id
      ? []
      : [
          ...filters.filter(
            (filter) =>
              filter.startsWith(prefix) && filter !== `${prefix}${id}`,
          ),
          `${prefix}${id}`,
        ];
  const headings = [...others, ...picks];

  return {
    ...(headings.length === 0 ? {} : { filters: headings }),
    levels: [...levels.filter((held) => held !== level), level],
  };
}

/** The level a pick belongs to: a value's field, else itself. */
export function toPickLevel(
  id: string,
  fields: readonly EventGroupField[],
): string {
  const field = fields.find(
    ({ id: fieldId, values }) =>
      fieldId === id || values.some((value) => value.id === id),
  );

  return field?.id ?? id;
}

// 🔏 Private Functions
