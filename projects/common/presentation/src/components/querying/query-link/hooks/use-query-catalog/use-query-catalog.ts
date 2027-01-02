import { expandFacets } from "../../../query-bar/components/attribute-menu/components/attribute-index/attribute-index.utilities";
import {
  METRIC_PREFIX,
  PAGE_KEEPING_SLICES,
  PICKING_OPERATORS,
} from "../../../query-bar/query-bar.constants";
import {
  hasScoredRule,
  listSortFacets,
  toSentValues,
} from "../../../query-bar/query-bar.utilities";
import {
  DEFAULT_PAGE_SIZE,
  VALUE_OPTIONAL_OPERATORS,
} from "../../components/query-language/query-language.constants";

import type {
  AttributeIndex,
  AttributeStrip,
} from "../../../query-bar/components/attribute-menu/attribute-menu.types";
import type {
  QueryCatalog,
  QueryCatalogLimits,
  QueryCatalogOption,
  QuerySliceKey,
} from "../../../query-bar/query-bar.types";
import type {
  QueryFilterRule,
  QueryState,
} from "../../components/query-language/query-language.types";
import type { UseQueryCatalogResult } from "./use-query-catalog.types";

// 🧩 Hook

/**
 * Reads the catalog and writes slices of the query.
 */
export function useQueryCatalog(): UseQueryCatalogResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    countFilterNodes,
    findOption,
    listNamedAttributes,
    listUnloaded,
    nameOf,
    noteFailures,
    setSlice,
    toCaps,
    toFilterLimitReason,
    toFirstPage,
    toOverReason,
    toRankedQuery,
    toStatedFacets,
  };
}

// 🔏 Private Functions

/** The nodes the API counts against its cap: the tree's, and each value but a range's. */
function countFilterNodes(rules: readonly QueryFilterRule[]): number {
  const joined = new Map<string, number>();
  let count = 0;

  for (const rule of rules) {
    const { either, negated, operator, values } = rule;
    const isUnfinished =
      !VALUE_OPTIONAL_OPERATORS.has(operator) && values.join("").trim() === "";

    // Nothing unfinished is sent.
    if (isUnfinished) continue;

    const sent = toSentValues(rule).length;

    if (either !== undefined) {
      const alternatives = joined.get(either) ?? 0;

      // A second alternative adds the node that joins them.
      count += alternatives === 1 ? 1 : 0;
      joined.set(either, alternatives + 1);
    }

    count += operator === "BETWEEN" ? 1 : sent + 1;
    count += negated === true ? 1 : 0;
  }

  return count === 0 ? 0 : count + 1;
}

/** The option with a slug, at any depth. */
function findOption(
  options: readonly QueryCatalogOption[],
  slug: string,
): QueryCatalogOption | undefined {
  for (const option of options) {
    const found =
      option.slug === slug ? option : findOption(option.children ?? [], slug);

    if (found !== undefined) {
      return found;
    }
  }

  return undefined;
}

/** The attributes a query names options of, whose names need loading. */
function listNamedAttributes(
  value: QueryState,
  skipped: readonly string[] = [],
): string[] {
  const named = new Set<string>();

  for (const rule of value.filtering?.rules ?? []) {
    if (PICKING_OPERATORS.has(rule.operator) && rule.values.length > 0) {
      named.add(rule.field);
    }
  }

  for (const slug of skipped) named.delete(slug);

  return [...named];
}

/** The attributes whose values are still to be read: a category with nothing beneath it. */
function listUnloaded(catalog: QueryCatalog): ReadonlySet<string> {
  const unloaded = new Set<string>();

  for (const { slug, valueType } of catalog.attributes) {
    // Typed values are written, not read.
    if ((valueType ?? "CATEGORY") === "CATEGORY") unloaded.add(slug);
  }

  for (const { parents } of catalog.attributes) {
    for (const parent of parents) unloaded.delete(parent.slug);
  }

  return unloaded;
}

/** The name of the option with a slug, else the slug itself. */
function nameOf(options: readonly QueryCatalogOption[], slug: string): string {
  // Walked here: a call to findOption would deepen every caller's call stack.
  const pending = [...options];

  for (const option of pending) {
    if (option.slug === slug) return option.name;

    pending.push(...(option.children ?? []));
  }

  return slug;
}

/** An attribute newly failed may be asked again; one no longer listed has been. */
function noteFailures(
  requested: Set<string>,
  before: readonly string[],
  after: readonly string[],
): void {
  for (const slug of after) {
    if (!before.includes(slug)) {
      requested.delete(slug);
    }
  }

  for (const slug of before) {
    if (!after.includes(slug)) {
      requested.add(slug);
    }
  }
}

/**
 * The query with one slice set or removed, returning pages to the first and
 * closing headings the change redraws.
 */
function setSlice<K extends QuerySliceKey>(
  value: QueryState,
  key: K,
  slice: QueryState[K],
): QueryState {
  const next: QueryState = { ...value };

  if (slice === undefined) {
    Reflect.deleteProperty(next, key);
  } else {
    next[key] = slice;
  }

  if (next.pagination !== undefined && !PAGE_KEEPING_SLICES.has(key)) {
    next.pagination = toFirstPage(next.pagination);
  }

  if (next.open === undefined) {
    return next;
  }

  const resized =
    key === "pagination" &&
    (value.pagination?.size ?? DEFAULT_PAGE_SIZE) !==
      (next.pagination?.size ?? DEFAULT_PAGE_SIZE);

  if (key === "grouping" || key === "viewing") {
    delete next.open;
  } else if (key === "filtering" || key === "sorting" || resized) {
    const open: Record<string, number> = {};

    for (const path of Object.keys(next.open)) {
      open[path] = 1;
    }

    next.open = open;
  }

  return next;
}

/** What a strip's ticks may not pass: its own maximum, and a sorting's reach. */
function toCaps(
  limits: QueryCatalogLimits | undefined,
  strip: AttributeStrip,
): { maximum: number | undefined; reach: number | undefined } {
  const maximum = {
    filter: limits?.filterNodes,
    group: limits?.groupingFacets,
    select: limits?.selectingAttributes,
    sort: limits?.sortingFacets,
  }[strip];
  const reached = strip === "sort" ? limits?.sortingAttributes : undefined;

  return { maximum, reach: reached ?? undefined };
}

/** Why a change may not grow the filter past its cap. */
function toFilterLimitReason(maximum: number): string {
  return `Filter limit reached: ${maximum} parts.`;
}

/** The first page at the size held; none for the standard size, where one is given. */
function toFirstPage<TSize extends number>(
  pagination: undefined | { page: number; size: TSize },
  standard?: TSize,
): undefined | { page: number; size: TSize } {
  return pagination === undefined || pagination.size === standard
    ? undefined
    : { page: 1, size: pagination.size };
}

/** Why a toggled query passes a limit by growing; clears never do. */
function toOverReason(
  {
    index,
    maximum = Infinity,
    query,
    reach,
    strip,
  }: {
    index: AttributeIndex;
    maximum?: number | undefined;
    query: QueryState;
    /** The most attributes a sorting reaches, its roots expanded. */
    reach?: number | undefined;
    strip: AttributeStrip;
  },
  next: QueryState,
  [nodes, held]: readonly [number, number],
): string | undefined {
  if (strip === "filter") {
    return nodes > maximum && nodes > held
      ? toFilterLimitReason(maximum)
      : undefined;
  }

  if (strip === "select") return toSelectingReason(next, query, maximum);

  const attributes = [...index.attributes.values()];
  const name = strip === "group" ? "Grouping" : "Sorting";
  // A root in Group is as many facets in the results; in Sort it is one.
  let count = next.sorting?.facets.length ?? 0;
  let before = query.sorting?.facets.length ?? 0;

  if (strip === "group") {
    count = expandFacets(attributes, next.grouping?.facets ?? []).length;
    before = expandFacets(attributes, query.grouping?.facets ?? []).length;
  }

  if (count > maximum && count > before) {
    return `${name} limit reached: facets ${maximum}.`;
  }

  if (reach === undefined) return undefined;

  const after = expandFacets(
    attributes,
    (next.sorting?.facets ?? []).map(({ field }) => field),
    "sort",
  ).length;
  const current = expandFacets(
    attributes,
    (query.sorting?.facets ?? []).map(({ field }) => field),
    "sort",
  ).length;

  return after > reach && after > current
    ? `Sorting limit reached: attributes ${reach}.`
    : undefined;
}

/** The query less a relevance sort that nothing scores for. */
function toRankedQuery(next: QueryState): QueryState {
  const { sorting, ...unsorted } = next;

  if (sorting === undefined || hasScoredRule(next)) return next;

  const facets = listSortFacets(sorting.facets, false);

  if (facets.length === sorting.facets.length) return next;

  return facets.length === 0 ? unsorted : { ...next, sorting: { facets } };
}

/** Why a selection passes its cap by growing, its metrics not counted. */
function toSelectingReason(
  next: QueryState,
  query: QueryState,
  maximum: number,
): string | undefined {
  let count = 0;
  let held = 0;

  // Loops rather than callbacks keep the call stacks shallow.
  for (const slug of next.selecting?.attributes ?? []) {
    count += slug.startsWith(METRIC_PREFIX) ? 0 : 1;
  }

  for (const slug of query.selecting?.attributes ?? []) {
    held += slug.startsWith(METRIC_PREFIX) ? 0 : 1;
  }

  return count > maximum && count > held
    ? `Selecting limit reached: attributes ${maximum}.`
    : undefined;
}

/** A grouping or sort as a link states it: none for no facet, or for the default's. */
function toStatedFacets<TFacet>(
  facets: readonly TFacet[] = [],
  standard: readonly TFacet[] = [],
): undefined | { facets: TFacet[] } {
  return facets.length === 0 ||
    JSON.stringify(facets) === JSON.stringify(standard)
    ? undefined
    : { facets: [...facets] };
}
