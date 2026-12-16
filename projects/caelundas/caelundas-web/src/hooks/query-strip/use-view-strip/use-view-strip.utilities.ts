// 🌎 Public Functions

import { EMPTY_EVENT_FILTER } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";

import type {
  EventFilterNode,
  EventFilterQuery,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  ViewLevelReference,
  ViewMatch,
  ViewSelection,
} from "../../../components/querying/query-bar/components/view-strip/view-strip.types";

/** What a view writes to the link, or nothing for a view the data lacks. */
export function getViewSelection(
  views: readonly ViewMatch[],
  id: string | undefined,
): undefined | ViewSelection {
  for (const view of views) {
    if (view.id === id) {
      return { filter: view.filter, group: view.group, sort: view.sort };
    }
  }

  return undefined;
}

/** The ids a group level picks, in path order: each path's tag, or with `leaves` the leaf tags beneath it, once each. */
export function listPickedTagIds(
  values: readonly Readonly<{ id: string; path: string }>[],
  reference: Readonly<ViewLevelReference>,
): string[] {
  const parents = new Set<string>();

  for (const value of values) {
    parents.add(
      value.path.slice(0, Math.max(0, value.path.lastIndexOf(" / "))),
    );
  }

  const picked = new Set<string>();

  for (const path of reference.paths ?? []) {
    for (const value of values) {
      const isLeafBeneath =
        value.path.startsWith(`${path} / `) && !parents.has(value.path);

      if (reference.leaves === true ? isLeafBeneath : value.path === path) {
        picked.add(value.id);
      }
    }
  }

  return [...picked];
}

/** A view's filter: its kept tags, and each omitted tag left out. */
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
