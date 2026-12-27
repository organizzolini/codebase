import { useCallback, useMemo } from "react";

import { useQuerySlices } from "../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { SEARCH_EITHER } from "../../../../query-bar.constants";
import { useAttributePicks } from "../../../attribute-menu/hooks/use-attribute-picks/use-attribute-picks";

import type { UseQuerySlicesResult } from "../../../../../query-link/hooks/use-query-slices/use-query-slices.types";
import type {
  QueryFilterRule,
  QuerySortLevel,
  QueryState,
} from "../../../../query-bar.types";
import type { AttributeIndex } from "../../../attribute-menu/attribute-menu.types";
import type { UseAttributePicksResult } from "../../../attribute-menu/hooks/use-attribute-picks/use-attribute-picks.types";
import type { FacetPlace } from "../../facet-actions.types";
import type { UseFacetEditsResult } from "./use-facet-edits.types";

// 🧩 Hook

/**
 * Moves, keeps, removes and joins what a facet holds.
 */
export function useFacetEdits(): UseFacetEditsResult {
  // 🪝 Hooks
  const { toLevels } = useAttributePicks();
  const { keepRequired } = useQuerySlices();

  // 🏗 Setup

  // 💪 Handlers
  const keepOnly = useMemo(() => makeKeepOnly(toLevels), [toLevels]);
  const moveLevel = useCallback(
    (query: QueryState, options1: FacetPlace & { step: -1 | 1 }): QueryState =>
      moveLevelUsing(toLevels, query, options1),
    [toLevels],
  );
  const removeFacet = useMemo(
    () => makeRemoveFacet(keepRequired, toLevels),
    [keepRequired, toLevels],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    dropStanding,
    joinWithOr,
    keepOnly,
    moveLevel,
    removeFacet,
    reverseLevel,
    tidyFilters,
  };
}

// 🔏 Private Functions

/** The query less a standing default sort, which only reverses, else itself. */
function dropStanding(
  { attributes }: AttributeIndex,
  query: QueryState,
): QueryState {
  const levels = query.sorting?.levels ?? [];
  const own: QuerySortLevel[] = [];

  for (const level of levels) {
    if (!attributes.get(level.field)?.standing) own.push(level);
  }

  if (own.length === levels.length) return query;

  const { sorting: _sorting, ...rest } = query;

  return own.length === 0 ? rest : { ...rest, sorting: { levels: own } };
}

/** Whether a level is the default grouping's one, standing for no grouping. */
function isLoneDefault(
  { attributes, steps }: AttributeIndex,
  { field }: QuerySortLevel,
): boolean {
  return attributes.get(steps.get(field) ?? field)?.isLoneDefault === true;
}

/** Whether a level stands for an attribute always grouped by. */
function isRequiredLevel(
  { attributes, covered, steps }: AttributeIndex,
  { field }: QuerySortLevel,
): boolean {
  const slug = steps.get(field) ?? field;

  for (const member of covered.group.get(slug) ?? [slug]) {
    if (attributes.get(member)?.isGroupingRequired === true) return true;
  }

  return false;
}

/** Gives a filter an unused "or" name, or keeps the one it has. */
function joinWithOr(
  query: QueryState,
  at: number,
): { either: string; query: QueryState } {
  const rules = query.filtering?.rules ?? [];
  const names = new Set<string | undefined>();

  for (const rule of rules) names.add(rule.either);

  const rule = rules[at];
  let count = 1;

  while (names.has(`or-${count}`)) count++;

  // The search box's rules are its own, so its name is never shared.
  const held = rule?.either === SEARCH_EITHER ? undefined : rule?.either;
  const either = held ?? `or-${count}`;

  if (rule === undefined || held !== undefined) {
    return { either, query };
  }

  const next = [...rules];
  next[at] = { ...rule, either };

  return { either, query: { ...query, filtering: { rules: next } } };
}

/** The query with one filter, made plain, and the required ones. */
function keepFilter(
  { attributes }: AttributeIndex,
  query: QueryState,
  at: number,
): QueryState {
  const rules = query.filtering?.rules ?? [];
  const kept: QueryFilterRule[] = [];
  let isSame = true;

  for (const [position, rule] of rules.entries()) {
    const { either, ...plain } = rule;

    if (position === at) {
      kept.push(either === undefined ? rule : plain);
      isSame &&= either === undefined;
    } else if (
      either === undefined &&
      attributes.get(rule.field)?.isFilteringRequired === true
    ) {
      kept.push(rule);
    } else {
      isSame = false;
    }
  }

  return isSame || rules[at] === undefined
    ? query
    : { ...query, filtering: { rules: kept } };
}

/**
 * The query with one facet and the required ones, else itself. One part of an
 * "or" filter stays alone, as a plain filter.
 */
function makeKeepOnly(
  toLevels: UseAttributePicksResult["toLevels"],
): (
  index: AttributeIndex,
  query: QueryState,
  { at, strip }: FacetPlace,
) => QueryState {
  return (
    index: AttributeIndex,
    query: QueryState,
    { at, strip }: FacetPlace,
  ): QueryState => {
    if (strip === "filter") return keepFilter(index, query, at);

    const levels = toLevels(query, strip);
    const kept: QuerySortLevel[] = [];

    for (const [position, level] of levels.entries()) {
      // Only a grouping has levels that stay.
      const isKept =
        position === at || (strip === "group" && isRequiredLevel(index, level));

      if (isKept) kept.push(level);
    }

    return kept.length === levels.length || levels[at] === undefined
      ? query
      : writeLevels(query, strip, kept);
  };
}

/**
 * The query without a facet, else itself where it is required. An "or" filter
 * left with one part is plain again.
 */
function makeRemoveFacet(
  keepRequired: UseQuerySlicesResult["keepRequired"],
  toLevels: UseAttributePicksResult["toLevels"],
): (
  index: AttributeIndex,
  query: QueryState,
  { at, strip }: FacetPlace,
) => QueryState {
  return (
    index: AttributeIndex,
    query: QueryState,
    { at, strip }: FacetPlace,
  ): QueryState => {
    if (strip === "filter") {
      const rules = query.filtering?.rules ?? [];
      const rule = rules[at];

      if (rule === undefined) return query;

      const rest = [...rules];
      rest.splice(at, 1);
      const isRequired =
        rule.either === undefined &&
        index.attributes.get(rule.field)?.isFilteringRequired === true;
      const kept = keepRequired(rest, rules, new Set(isRequired ? [rule] : []));

      // Longer, or the old rules, once the required one is put back.
      return kept.length === rest.length
        ? tidyFilters({ ...query, filtering: { rules: rest } })
        : query;
    }

    const levels = toLevels(query, strip);
    const level = levels[at];

    if (
      level === undefined ||
      (strip === "group" &&
        (isRequiredLevel(index, level) || isLoneDefault(index, level)))
    ) {
      return query;
    }

    const rest = [...levels];
    rest.splice(at, 1);

    return writeLevels(query, strip, rest);
  };
}

/** The query with a level one place earlier or later, else itself. */
function moveLevelUsing(
  toLevels: UseAttributePicksResult["toLevels"],
  query: QueryState,
  { at, step, strip }: FacetPlace & { step: -1 | 1 },
): QueryState {
  if (strip === "filter") return query;

  const levels = [...toLevels(query, strip)];
  const moved = levels[at];
  const other = levels[at + step];

  if (moved === undefined || other === undefined) return query;

  levels[at] = other;
  levels[at + step] = moved;

  return writeLevels(query, strip, levels);
}

/** The query with one sort level ordered the other way. */
function reverseLevel(query: QueryState, at: number): QueryState {
  const levels = query.sorting?.levels ?? [];
  const level = levels[at];

  if (level === undefined) return query;

  const order = level.order === "ASCENDING" ? "DESCENDING" : "ASCENDING";

  const next = [...levels];
  next[at] = { ...level, order };

  return { ...query, sorting: { levels: next } };
}

/** Makes each "or" filter of one part plain, bar the search box's. Run as menus close. */
function tidyFilters(query: QueryState): QueryState {
  const rules = query.filtering?.rules ?? [];
  const parts = new Map<string, number>();

  for (const { either } of rules) {
    if (either !== undefined) parts.set(either, (parts.get(either) ?? 0) + 1);
  }

  const next: QueryFilterRule[] = [];
  let isSame = true;

  for (const rule of rules) {
    const { either, ...plain } = rule;
    const isLone =
      either !== undefined &&
      either !== SEARCH_EITHER &&
      parts.get(either) === 1;

    next.push(isLone ? plain : rule);
    isSame &&= !isLone;
  }

  return isSame ? query : { ...query, filtering: { rules: next } };
}

/** The query with these levels. */
function writeLevels(
  query: QueryState,
  strip: "group" | "sort",
  next: readonly QuerySortLevel[],
): QueryState {
  if (strip === "sort") {
    const sorting = next.length === 0 ? undefined : { levels: next };

    return { ...query, sorting };
  }

  const levels: string[] = [];

  for (const { field } of next) levels.push(field);

  const grouping = levels.length === 0 ? undefined : { levels };

  return { ...query, grouping };
}
