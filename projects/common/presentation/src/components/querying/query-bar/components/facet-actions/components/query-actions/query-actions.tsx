import {
  ArrowDown,
  ArrowUp,
  ChevronsDownUp,
  ChevronsUpDown,
  Crosshair,
  Split,
  Trash2,
} from "lucide-react";

import { SEARCH_EITHER } from "../../../../query-bar.constants";
import { indexAttributes } from "../../../attribute-menu/components/attribute-index/attribute-index.utilities";
import { MOVES } from "../../facet-actions.constants";
import {
  joinWithOr,
  keepOnly,
  moveLevel,
  removeFacet,
  reverseLevel,
} from "../../facet-actions.utilities";
import { FacetMenu } from "../facet-menu/facet-menu";

import type { QueryState } from "../../../../query-bar.types";
import type { QueryFacetSource } from "../../facet-actions.types";
import type {
  FacetMenuItem,
  FacetMenuProperties,
} from "../facet-menu/facet-menu";
import type { ReactNode } from "react";

// 🔖 Type

/** A Group, Sort or Filter facet, and its menu button. */
export type QueryActionsProperties = Omit<FacetMenuProperties, "items"> &
  QueryFacetSource;

/** The query each action makes, itself where none. */
interface Changes {
  earlier: QueryState;
  later: QueryState;
  only: QueryState;
  removed: QueryState;
}

// 🧩 Component

/**
 * Renders the actions of a facet of Group, Sort or Filter. A required facet has no Remove, and a required filter no Or….
 */
export function QueryActions(
  properties: Readonly<QueryActionsProperties>,
): ReactNode {
  const { at, attributes, className, isSheet, query, strip, trigger } =
    properties;

  // 🪝 Hooks

  // 🏗 Setup
  const index = indexAttributes(attributes);
  const place = { at, strip };
  const items = toItems(properties, {
    earlier: moveLevel(query, { ...place, step: -1 }),
    later: moveLevel(query, { ...place, step: 1 }),
    only: keepOnly(index, query, place),
    removed: removeFacet(index, query, place),
  });

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <FacetMenu
      className={className}
      isSheet={isSheet}
      items={items}
      trigger={trigger}
    />
  );
}

// 🔏 Private Functions

/** The menu's rows, in order. */
function toItems(
  properties: Readonly<QueryActionsProperties>,
  { earlier, later, only, removed }: Changes,
): (FacetMenuItem | undefined)[] {
  const { at, isSheet, onChange, onCollapseAll, onExpandAll } = properties;
  const { onOnly, onOr, onRemove, query, strip } = properties;
  // An action that would change nothing has no handler.
  const to = (next: QueryState): (() => void) | undefined =>
    next === query
      ? undefined
      : () => {
          onChange(next);
        };
  const isRequired = removed === query;
  const isAscending = query.sorting?.levels[at]?.order === "ASCENDING";
  const rule = query.filtering?.rules[at];
  const moves =
    strip === "filter"
      ? []
      : [
          { ...(isSheet ? MOVES.up : MOVES.left), onSelect: to(earlier) },
          { ...(isSheet ? MOVES.down : MOVES.right), onSelect: to(later) },
        ];

  return [
    onCollapseAll && {
      icon: ChevronsDownUp,
      label: "Collapse all",
      onSelect: onCollapseAll,
    },
    onExpandAll && {
      icon: ChevronsUpDown,
      label: "Expand all",
      onSelect: onExpandAll,
    },
    strip === "sort"
      ? {
          icon: isAscending ? ArrowDown : ArrowUp,
          label: isAscending ? "Descending" : "Ascending",
          onSelect: () => {
            onChange(reverseLevel(query, at));
          },
        }
      : undefined,
    ...moves,
    strip === "filter" &&
    onOr &&
    rule &&
    !isRequired &&
    rule.either !== SEARCH_EITHER
      ? {
          icon: Split,
          label: "Or…",
          onSelect: () => {
            const joined = joinWithOr(query, at);

            onChange(joined.query);
            onOr(joined.either, rule.field);
          },
        }
      : undefined,
    {
      icon: Crosshair,
      label: "Only",
      onSelect:
        only === query
          ? undefined
          : () => {
              onOnly?.();
              onChange(only);
            },
    },
    isRequired
      ? undefined
      : {
          icon: Trash2,
          label: "Remove",
          onSelect: () => {
            onRemove?.();
            onChange(removed);
          },
        },
  ];
}
