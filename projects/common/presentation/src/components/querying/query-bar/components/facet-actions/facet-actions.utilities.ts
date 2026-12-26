import { keepRequired } from "../../../query-link/query-link.utilities";
import { SEARCH_EITHER } from "../../query-bar.constants";
import { toLevels } from "../attribute-menu/attribute-menu.utilities";

import type {
  QueryFilterRule,
  QuerySortLevel,
  QueryState,
} from "../../query-bar.types";
import type { AttributeIndex } from "../attribute-menu/attribute-menu.types";
import type { FacetPlace } from "./facet-actions.types";

// 🌎 Public Functions

/** The query less a standing default sort, which only reverses, else itself. */
export function dropStanding(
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

/** Gives a filter an unused "or" name, or keeps the one it has. */
export function joinWithOr(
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

/**
 * The query with one facet and the required ones, else itself. One part of an
 * "or" filter stays alone, as a plain filter.
 */
export function keepOnly(
  index: AttributeIndex,
  query: QueryState,
  { at, strip }: FacetPlace,
): QueryState {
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
}

/** The query with a level one place earlier or later, else itself. */
export function moveLevel(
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

/**
 * The query without a facet, else itself where it is required. An "or" filter
 * left with one part is plain again.
 */
export function removeFacet(
  index: AttributeIndex,
  query: QueryState,
  { at, strip }: FacetPlace,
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
}

/** The query with one sort level ordered the other way. */
export function reverseLevel(query: QueryState, at: number): QueryState {
  const levels = query.sorting?.levels ?? [];
  const level = levels[at];

  if (level === undefined) return query;

  const order = level.order === "ASCENDING" ? "DESCENDING" : "ASCENDING";

  const next = [...levels];
  next[at] = { ...level, order };

  return { ...query, sorting: { levels: next } };
}

/** Makes each "or" filter of one part plain, bar the search box's. Run as menus close. */
export function tidyFilters(query: QueryState): QueryState {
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

// 🔏 Private Functions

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

/** The query with these levels, a grouping keeping only their filters. */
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
  const filters: string[] = [];

  for (const { field } of next) levels.push(field);

  for (const filter of query.grouping?.filters ?? []) {
    if (levels.includes(filter.slice(0, filter.indexOf("/")))) {
      filters.push(filter);
    }
  }

  const grouping =
    levels.length === 0
      ? undefined
      : { ...(filters.length === 0 ? {} : { filters }), levels };

  return { ...query, grouping };
}
