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
import { MOVES } from "../../facet-actions.constants";
import { useFacetEdits } from "../../hooks/use-facet-edits/use-facet-edits";
import { FacetMenu } from "../facet-menu/facet-menu";

import type { QueryState } from "../../../../query-bar.types";
import type { QueryFacetSource } from "../../facet-actions.types";
import type { UseFacetEditsResult } from "../../hooks/use-facet-edits/use-facet-edits.types";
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
  /** The query they are made from. */
  own: QueryState;
  removed: QueryState;
}

// 🧩 Component

/**
 * Renders the actions of a facet of Group, Sort or Filter. A required facet has no Remove, and a required filter no Or….
 */
export function QueryActions(
  properties: Readonly<QueryActionsProperties>,
): ReactNode {
  const { at, className, index, isSheet, query, strip, trigger } = properties;

  // 🪝 Hooks
  const {
    dropStanding,
    joinWithOr,
    keepOnly,
    moveLevel,
    removeFacet,
    reverseLevel,
  } = useFacetEdits();

  // 🏗 Setup
  const place = { at, strip };
  // A standing default is no level to move past, keep alone or remove.
  const own = strip === "sort" ? dropStanding(index, query) : query;
  const items = makeToItems(joinWithOr, reverseLevel)(properties, {
    earlier: moveLevel(own, { ...place, step: -1 }),
    later: moveLevel(own, { ...place, step: 1 }),
    only: keepOnly(index, own, place),
    own,
    removed: removeFacet(index, own, place),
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
function makeToItems(
  joinWithOr: UseFacetEditsResult["joinWithOr"],
  reverseLevel: UseFacetEditsResult["reverseLevel"],
): (
  properties: Readonly<QueryActionsProperties>,
  { earlier, later, only, own, removed }: Changes,
) => (FacetMenuItem | undefined)[] {
  return (
    properties: Readonly<QueryActionsProperties>,
    { earlier, later, only, own, removed }: Changes,
  ): (FacetMenuItem | undefined)[] => {
    const { at, index, isSheet, onChange } = properties;
    const onCollapseAll =
      properties.canCollapse?.(at) === false
        ? undefined
        : properties.onCollapseAll;
    const { onOnly, onOr, onRemove, query, strip } = properties;
    const onExpandAll =
      properties.canExpand?.(at) === false ? undefined : properties.onExpandAll;
    // An action that would change nothing has no handler.
    const to = (next: QueryState): (() => void) | undefined =>
      next === own
        ? undefined
        : () => {
            onChange(next);
          };
    const isRequired = removed === own;
    const standing = index.attributes.get(
      (strip === "sort" && query.sorting?.levels[at]?.field) || "",
    )?.standing;
    const isAscending = query.sorting?.levels[at]?.order === "ASCENDING";
    const rule = query.filtering?.rules[at];
    const moves =
      strip === "filter"
        ? []
        : [
            { ...(isSheet ? MOVES.up : MOVES.left), onSelect: to(earlier) },
            { ...(isSheet ? MOVES.down : MOVES.right), onSelect: to(later) },
          ];

    const direction: FacetMenuItem | undefined =
      strip === "sort"
        ? {
            icon: isAscending ? ArrowDown : ArrowUp,
            label: isAscending ? "Descending" : "Ascending",
            onSelect:
              standing?.canReverse === false
                ? undefined
                : () => {
                    onChange(reverseLevel(query, at));
                  },
          }
        : undefined;

    if (standing) return [direction];

    return [
      onCollapseAll && {
        icon: ChevronsDownUp,
        label: "Collapse all",
        onSelect: () => {
          onCollapseAll(at);
        },
      },
      onExpandAll && {
        icon: ChevronsUpDown,
        label: "Expand all",
        onSelect: () => {
          onExpandAll(at);
        },
      },
      direction,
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
          only === own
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
  };
}
