import type {
  FilterGroupFieldsFragment,
  ViewFieldsFragment,
} from "../../../../../../../graphql/generated/operations";
import type {
  EventFilterNode,
  EventFilterQuery,
} from "../../../filter-strip/components/event-filter-model/event-filters.types";
import type { ResolvedView } from "./views.types";

// 🌎 Public Functions

/**
 * Reads a view the API answered as the calendar's own ReUI filter tree,
 * each node given an id from the view's.
 */
export function toView(view: ViewFieldsFragment): ResolvedView {
  return {
    description: view.description,
    filter: toGroup(view.filter, view.id, "0"),
    id: view.id,
    name: view.name,
  };
}

// 🔏 Private Functions

/**
 * Reads an API filter group as a ReUI group: rules first, then nested groups.
 * `position` locates it in the view.
 */
function toGroup(
  group: FilterGroupFieldsFragment & {
    groups?: null | readonly FilterGroupFieldsFragment[];
  },
  viewId: string,
  position: string,
): EventFilterQuery {
  const nodes: EventFilterNode[] = [];

  // Loops rather than mapping callbacks, which would add a frame beneath every
  // view's call stack.
  for (const rule of group.rules ?? []) {
    nodes.push({
      id: `${viewId}-${position}-${String(nodes.length)}`,
      ...(rule.negated === true ? { negated: true } : {}),
      operator: rule.operator,
      path: [...rule.path],
      type: "rule",
      value: rule.values ?? [],
    });
  }

  for (const child of group.groups ?? []) {
    nodes.push(toGroup(child, viewId, `${position}-${String(nodes.length)}`));
  }

  return {
    combinator: group.combinator === "OR" ? "or" : "and",
    id: `${viewId}-${position}`,
    rules: nodes,
    type: "group",
  };
}
