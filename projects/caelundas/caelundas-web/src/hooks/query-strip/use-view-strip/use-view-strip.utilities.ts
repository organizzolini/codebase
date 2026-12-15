// 🌎 Public Functions

import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import type {
  EventFilterNode,
  EventFilterQuery,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

/** The filter a view writes: its kept tags, with each omitted tag left out alongside them; the opening filter for none. */
export function toViewFilter(
  id: string,
  rules: EventFilterNode[],
  omitted: EventFilterNode[],
): EventFilterQuery {
  if (omitted.length === 0) {
    return rules.length === 0
      ? EMPTY_EVENT_FILTER
      : {
          combinator: rules.length > 1 ? "or" : "and",
          id: `view-${id}`,
          rules,
          type: "group",
        };
  }

  const kept: EventFilterNode[] =
    rules.length === 0
      ? []
      : [
          {
            combinator: rules.length > 1 ? "or" : "and",
            id: `view-${id}-kept`,
            rules,
            type: "group",
          },
        ];

  return {
    combinator: "and",
    id: `view-${id}`,
    rules: [...kept, ...omitted],
    type: "group",
  };
}

// 🔏 Private Functions
