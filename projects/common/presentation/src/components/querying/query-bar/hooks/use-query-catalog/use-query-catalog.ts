import {
  DEFAULT_PAGE_SIZE,
  PAGE_KEEPING_SLICES,
  PICKING_OPERATORS,
  VALUE_OPTIONAL_OPERATORS,
} from "../../query-bar.constants";
import type { QueryStripFold } from "../../../query-strip/query-strip.types";
import type {
  AnyQueryCatalog,
  AttributeCatalog,
  QueryAttribute,
  QueryBarStripProperties,
  QueryCatalogOption,
  QueryFilterRule,
  QueryFoldableStrip,
  QueryNumberOperator,
  QueryPickChanges,
  QueryRangeLimits,
  QuerySliceKey,
  QueryState,
} from "../../query-bar.types";
import {
  listSortLevels,
  hasScoredRule,
  toSentValues,
} from "../../query-bar.utilities";
import type { UseQueryCatalogResult } from "./use-query-catalog.types";

// 🧩 Hook

/**
 * DOC:use-query-catalog
 */
export function useQueryCatalog(): UseQueryCatalogResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    countFilterNodes,
    findDiscrete,
    findNumberLimits,
    findOption,
    isAttributeCatalog,
    listNamedAttributes,
    listOffered,
    listUnloaded,
    nameOf,
    noteFailures,
    setSlice,
    toChanges,
    toFilterLimitReason,
    toFold,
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

    const isRange = operator === "BETWEEN" || operator === "NOT_BETWEEN";
    // Sent as the positive under a `not`, which negating the rule cancels.
    const isOpposite = operator === "NEQ" || operator === "NOT_BETWEEN";

    count += isRange ? 1 : sent + 1;
    count += (negated === true) === isOpposite ? 0 : 1;
  }

  return count === 0 ? 0 : count + 1;
}

/** The attribute of a slug, if it holds options. */
function findDiscrete(
  attributes: readonly QueryAttribute[],
  slug: string,
): QueryAttribute | undefined {
  // Loops rather than callbacks keep these call stacks shallow.
  for (const attribute of attributes) {
    if (attribute.slug === slug && attribute.discrete !== undefined) {
      return attribute;
    }
  }

  return undefined;
}

/** The limits and operators of a numeric attribute. */
function findNumberLimits(
  attributes: readonly QueryAttribute[],
  field: string,
):
  | (QueryRangeLimits & {
      operators?: readonly QueryNumberOperator[] | undefined;
    })
  | undefined {
  // A loop rather than a callback keeps these call stacks shallow.
  for (const { continuous, slug } of attributes) {
    if (slug === field && continuous?.kind === "number") return continuous;
  }

  return undefined;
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

/** Whether a catalog's attributes are of the shared shape. */
function isAttributeCatalog(
  catalog: AnyQueryCatalog,
): catalog is AttributeCatalog {
  // Only an old attribute names its strips.
  for (const attribute of catalog.attributes) {
    if (!("strips" in attribute)) return true;
  }

  return false;
}

/** The attributes a query names options of, whose names need loading. */
function listNamedAttributes(
  value: QueryState,
  skipped: readonly string[] = [],
): string[] {
  const named = new Set<string>();

  const { filters = [], lists = [] } = value.grouping ?? {};

  for (const reference of [...filters, ...lists.flat()]) {
    const end = reference.indexOf("/");

    if (end !== -1) named.add(reference.slice(0, end));
  }

  for (const rule of value.filtering?.rules ?? []) {
    if (PICKING_OPERATORS.has(rule.operator) && rule.values.length > 0) {
      named.add(rule.field);
    }
  }

  for (const slug of skipped) named.delete(slug);

  return [...named];
}

/** The attributes a strip offers, in the catalog's order. */
function listOffered(
  attributes: readonly QueryAttribute[],
  strip: QueryAttribute["strips"][number],
): QueryAttribute[] {
  const offered: QueryAttribute[] = [];

  for (const attribute of attributes) {
    if (attribute.strips.includes(strip)) offered.push(attribute);
  }

  return offered;
}

/**
 * The attributes whose values are still to be read: listed options without
 * any, or a category of the shared shape with nothing beneath it.
 */
function listUnloaded(catalog: AnyQueryCatalog): ReadonlySet<string> {
  const unloaded = new Set<string>();

  if (isAttributeCatalog(catalog)) {
    for (const { slug, valueType } of catalog.attributes) {
      // Typed values are written, not read.
      if ((valueType ?? "CATEGORY") === "CATEGORY") unloaded.add(slug);
    }

    for (const { parents } of catalog.attributes) {
      for (const parent of parents ?? []) unloaded.delete(parent.slug);
    }
  } else {
    for (const { discrete, slug } of catalog.attributes) {
      if (discrete !== undefined && discrete.options === undefined) {
        unloaded.add(slug);
      }
    }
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

/** Why a change may not grow the filter past its cap. */
function toFilterLimitReason(maximum: number): string {
  return `Filter limit reached: ${maximum} parts.`;
}

/** One strip's fold, which the query keeps and no page resets. */
function toFold(
  properties: Readonly<Pick<QueryBarStripProperties, "onChange" | "value">>,
  strip: QueryFoldableStrip,
): QueryStripFold {
  const { onChange, value } = properties;
  const others = (value.folded ?? []).filter((other) => other !== strip);

  return {
    isFolded: value.folded?.includes(strip) === true,
    onFold: () => {
      onChange({ ...value, folded: [...others, strip] });
    },
    onUnfold: () => {
      onChange({ ...value, folded: others });
    },
  };
}

/** The query less a relevance sort that nothing scores for. */
function toRankedQuery(next: QueryState): QueryState {
  const { sorting, ...unsorted } = next;

  if (sorting === undefined || hasScoredRule(next)) return next;

  const levels = listSortLevels(sorting.levels, false);

  if (levels.length === sorting.levels.length) return next;

  return levels.length === 0 ? unsorted : { ...next, sorting: { levels } };
}
