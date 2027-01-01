import { METRIC_PREFIX, SEARCH_EITHER } from "../../../../query-bar.constants";

import type {
  QueryFilterRule,
  QuerySortFacet,
  QueryState,
} from "../../../../../query-link/components/query-language/query-language.types";
import type {
  AttributeIndex,
  FacetStrip,
} from "../../../attribute-menu/attribute-menu.types";
import type { UseAttributePicksResult } from "../../../attribute-menu/hooks/use-attribute-picks/use-attribute-picks.types";
import type { FacetPlace } from "../../facet-actions.types";
import type { UseFacetEditsResult } from "./use-facet-edits.types";

// 🧩 Hook

/**
 * Moves, keeps, removes and joins what a facet holds.
 */
export function useFacetEdits(): UseFacetEditsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    dropStanding,
    joinWithOr,
    keepOnly,
    moveFacet,
    removeFacet,
    reverseFacet,
    tidyFilters,
  };
}

// 🔏 Private Functions

/** The query less a standing default sort, which only reverses, else itself. */
function dropStanding(
  { attributes }: AttributeIndex,
  query: QueryState,
): QueryState {
  const facets = query.sorting?.facets ?? [];
  const own: QuerySortFacet[] = [];

  for (const facet of facets) {
    if (!attributes.get(facet.field)?.standing) own.push(facet);
  }

  if (own.length === facets.length) return query;

  const { sorting: _sorting, ...rest } = query;

  return own.length === 0 ? rest : { ...rest, sorting: { facets: own } };
}

/** Whether a facet is the default grouping's one, standing for no grouping. */
function isLoneDefault(
  { attributes, steps }: AttributeIndex,
  { field }: QuerySortFacet,
): boolean {
  return attributes.get(steps.get(field) ?? field)?.isLoneDefault === true;
}

/** Whether a facet stands for an attribute always grouped by. */
function isRequiredFacet(
  { attributes, covered, steps }: AttributeIndex,
  { field }: QuerySortFacet,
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
function keepOnly(
  index: AttributeIndex,
  query: QueryState,
  {
    at,
    strip,
    toFacets,
  }: FacetPlace & { toFacets: UseAttributePicksResult["toFacets"] },
): QueryState {
  if (strip === "filter") return keepFilter(index, query, at);

  const facets = toFacets(query, strip);
  const kept: QuerySortFacet[] = [];

  for (const [position, facet] of facets.entries()) {
    // Only a grouping has facets that stay.
    const isKept =
      position === at || (strip === "group" && isRequiredFacet(index, facet));

    if (isKept) kept.push(facet);
  }

  return kept.length === facets.length || facets[at] === undefined
    ? query
    : writeFacets(query, strip, kept);
}

/**
 * The query with a facet one place earlier or later, else itself. A selection
 * holds its metrics apart, so none passes an attribute.
 */
function moveFacet(
  query: QueryState,
  {
    at,
    step,
    strip,
    toFacets,
  }: FacetPlace & {
    step: -1 | 1;
    toFacets: UseAttributePicksResult["toFacets"];
  },
): QueryState {
  if (strip === "filter") return query;

  const facets = [...toFacets(query, strip)];
  const moved = facets[at];
  const other = facets[at + step];

  if (moved === undefined || other === undefined) return query;

  const isMetric = moved.field.startsWith(METRIC_PREFIX);

  if (
    strip === "select" &&
    isMetric !== other.field.startsWith(METRIC_PREFIX)
  ) {
    return query;
  }

  facets[at] = other;
  facets[at + step] = moved;

  return writeFacets(query, strip, facets);
}

/**
 * The query without a facet, else itself where it is required. An "or" filter
 * left with one part is plain again.
 */
function removeFacet(
  index: AttributeIndex,
  query: QueryState,
  {
    at,
    keepRequired,
    strip,
    toFacets,
  }: FacetPlace & {
    keepRequired: UseAttributePicksResult["keepRequired"];
    toFacets: UseAttributePicksResult["toFacets"];
  },
): QueryState {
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

  const facets = toFacets(query, strip);
  const facet = facets[at];

  if (
    facet === undefined ||
    (strip === "select" && index.isSelectingRequired && facets.length === 1) ||
    (strip === "group" &&
      (isRequiredFacet(index, facet) || isLoneDefault(index, facet)))
  ) {
    return query;
  }

  const rest = [...facets];
  rest.splice(at, 1);

  return writeFacets(query, strip, rest);
}

/** The query with one sort facet ordered the other way. */
function reverseFacet(query: QueryState, at: number): QueryState {
  const facets = query.sorting?.facets ?? [];
  const facet = facets[at];

  if (facet === undefined) return query;

  const order = facet.order === "ASCENDING" ? "DESCENDING" : "ASCENDING";

  const next = [...facets];
  next[at] = { ...facet, order };

  return { ...query, sorting: { facets: next } };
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

/** The query with these facets. */
function writeFacets(
  query: QueryState,
  strip: FacetStrip,
  next: readonly QuerySortFacet[],
): QueryState {
  if (strip === "sort") {
    const sorting = next.length === 0 ? undefined : { facets: next };

    return { ...query, sorting };
  }

  const facets: string[] = [];

  for (const { field } of next) facets.push(field);

  // An empty selection selects nothing, where none selects the default.
  if (strip === "select") {
    return { ...query, selecting: { attributes: facets } };
  }

  const grouping = facets.length === 0 ? undefined : { facets };

  return { ...query, grouping };
}
