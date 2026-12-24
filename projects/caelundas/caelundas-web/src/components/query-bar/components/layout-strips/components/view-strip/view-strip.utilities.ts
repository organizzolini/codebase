import type { EventFilterRule } from "../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { ViewSearch } from "../layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.schemas";

// 🌎 Public Functions

/** The rule keeping events of any of the kinds. */
export function keepKinds(...kinds: readonly string[]): EventFilterRule {
  return keepValues(
    "event-type",
    kinds.map((kind) => `event-type_${kind}`),
  );
}

/** The rule keeping events with any of a field's keys. */
export function keepValues(
  field: string,
  values: readonly string[],
): EventFilterRule {
  return {
    id: `view-keep-${field}`,
    operator: "is_any_of",
    path: [`tag:${field}`],
    type: "rule",
    value: [...values],
  };
}

/** A span view's search: the rules kept, then the fields it groups and sorts by. */
export function toViewSearch(
  id: string,
  rules: readonly EventFilterRule[],
  fields:
    | Readonly<{ group: readonly string[]; sort: readonly string[] }>
    | readonly string[],
): ViewSearch {
  const { group: grouped, sort: sorted } =
    "group" in fields ? fields : { group: fields, sort: fields };
  const group: NonNullable<ViewSearch["group"]> = [];
  const sort: NonNullable<ViewSearch["sort"]> = [];

  for (const field of grouped) {
    group.push({ field: `tag:${field}` });
  }

  for (const field of sorted) {
    sort.push({ direction: "asc", key: "tag", tag: `tag:${field}` });
  }

  return {
    filter: {
      combinator: "and",
      id: `view-${id}`,
      // Span views leave out boundary moments and stations.
      rules: [
        ...rules,
        {
          id: "view-omit-boundary",
          operator: "is_none_of",
          path: ["tag:temporality"],
          type: "rule",
          value: ["temporality_boundary"],
        },
      ],
      type: "group",
    },
    group,
    sort,
  };
}

// 🔏 Private Functions
