import {
  DEFAULT_PAGE_SIZE,
  PAGE_KEEPING_SLICES,
  PICKING_OPERATORS,
  VALUE_OPTIONAL_OPERATORS,
} from "../../../query-bar/query-bar.constants";
import {
  hasScoredRule,
  listSortLevels,
  toSentValues,
} from "../../../query-bar/query-bar.utilities";

import type {
  QueryCatalog,
  QueryCatalogOption,
  QueryFilterRule,
  QueryPickChanges,
  QuerySliceKey,
  QuerySortLevel,
  QueryState,
} from "../../../query-bar/query-bar.types";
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
    toChanges,
    toChosenBeside,
    toFilterLimitReason,
    toRankedQuery,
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
    next.pagination = { ...next.pagination, page: 1 };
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

/** What a new set of picks adds to the previous one, and takes away. */
function toChanges(
  previous: readonly string[],
  next: readonly string[],
): QueryPickChanges {
  const before = new Set(previous);
  const after = new Set(next);

  const added: string[] = [];
  const removed: string[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const value of after) {
    if (!before.has(value)) {
      added.push(value);
    }
  }

  for (const value of before) {
    if (!after.has(value)) {
      removed.push(value);
    }
  }

  return { added, removed };
}

/** The levels chosen beside a default that stands, or none once it is replaced. */
function toChosenBeside(
  levels: readonly QuerySortLevel[],
  { field, order }: QuerySortLevel,
  sets: readonly (readonly string[])[],
): QuerySortLevel[] | undefined {
  const chosen: QuerySortLevel[] = [];
  let exclusive: readonly string[] | undefined;

  // A loop rather than a callback keeps the call stacks shallow.
  for (const set of sets) if (set.includes(field)) exclusive ??= set;

  for (const [index, level] of levels.entries()) {
    if (level.field === field && level.order === order) {
      // Written last it still stands; ahead of others it was chosen.
      if (index === levels.length - 1) continue;

      return undefined;
    }

    if (!exclusive || exclusive.includes(level.field)) return undefined;

    chosen.push(level);
  }

  return chosen;
}

/** Why a change may not grow the filter past its cap. */
function toFilterLimitReason(maximum: number): string {
  return `Filter limit reached: ${maximum} parts.`;
}

/** The query less a relevance sort that nothing scores for. */
function toRankedQuery(next: QueryState): QueryState {
  const { sorting, ...unsorted } = next;

  if (sorting === undefined || hasScoredRule(next)) return next;

  const levels = listSortLevels(sorting.levels, false);

  if (levels.length === sorting.levels.length) return next;

  return levels.length === 0 ? unsorted : { ...next, sorting: { levels } };
}
