import type { LooseEventFilterGroup } from "./event-filter-tree.types";
import type { EventFilterNode, EventFilterQuery } from "./event-filters.types";

// 🌎 Public Functions

/**
 * Rebuilds a filter tree with keys in one fixed order and no unset `negated`,
 * so equal trees write equal JSON.
 */
export function normalizeEventFilter(
  group: LooseEventFilterGroup,
): EventFilterQuery {
  const rules: EventFilterNode[] = [];

  for (const node of group.rules) {
    rules.push(
      node.type === "group"
        ? normalizeEventFilter(node)
        : {
            id: node.id,
            ...(node.negated === undefined ? {} : { negated: node.negated }),
            operator: node.operator,
            path: [...node.path],
            type: "rule",
            value: node.value,
          },
    );
  }

  return { combinator: group.combinator, id: group.id, rules, type: "group" };
}

// 🔏 Private Functions
