import {
  DEFAULT_PAGE_SIZE,
  NUMBER_OPERATORS,
  PAGE_KEEPING_SLICES,
  RELEVANCE_SORT,
  SCORED_OPERATORS,
} from "./query-bar.constants";

import type { QueryStripFold } from "../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryBarStripProperties,
  QueryCatalogOption,
  QueryFilterCondition,
  QueryFilterNode,
  QueryFilterRule,
  QueryFoldableStrip,
  QueryInputShape,
  QueryNumberOperator,
  QueryOperator,
  QueryPickChanges,
  QueryRangeLimits,
  QuerySliceKey,
  QuerySortLevel,
  QueryState,
} from "./query-bar.types";

// 🌎 Public Functions

/** The nodes the API counts against its cap: the tree's, and each value but a range's. */
export function countFilterNodes(rules: readonly QueryFilterRule[]): number {
  let count = 0;

  for (const rule of rules) {
    if (isUnset(rule)) continue;

    const isRange =
      rule.operator === "BETWEEN" || rule.operator === "NOT_BETWEEN";

    count += isRange ? 1 : toSentValues(rule).length + 1;
    count += rule.negated === true ? 1 : 0;
  }

  return count === 0 ? 0 : count + 1;
}

/** The attribute of a slug, if it holds options. */
export function findDiscrete(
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
export function findNumberLimits(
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
export function findOption(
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

/** Whether a rule with a value scores its matches, so relevance can sort. */
export function hasScoredRule(value: QueryState): boolean {
  for (const rule of value.filtering?.rules ?? []) {
    // Excluded matches have no score.
    const isKept = rule.negated !== true;

    if (
      isKept &&
      SCORED_OPERATORS.has(rule.operator) &&
      rule.values.join("").trim() !== ""
    ) {
      return true;
    }
  }

  return false;
}

/** Whether an operator compares numbers. */
export function isNumberOperator(
  operator: QueryOperator,
): operator is QueryNumberOperator {
  return Object.hasOwn(NUMBER_OPERATORS, operator);
}

/** The attributes a query names options of, whose names need loading. */
export function listNamedAttributes(value: QueryState): string[] {
  const named = new Set<string>();

  const { filters = [], lists = [] } = value.grouping ?? {};

  for (const reference of [...filters, ...lists.flat()]) {
    const end = reference.indexOf("/");

    if (end !== -1) named.add(reference.slice(0, end));
  }

  for (const rule of value.filtering?.rules ?? []) {
    if (rule.operator === "IS" && rule.values.length > 0) {
      named.add(rule.field);
    }
  }

  return [...named];
}

/** The attributes a strip offers, in the catalog's order. */
export function listOffered(
  attributes: readonly QueryAttribute[],
  strip: QueryAttribute["strips"][number],
): QueryAttribute[] {
  const offered: QueryAttribute[] = [];

  for (const attribute of attributes) {
    if (attribute.strips.includes(strip)) offered.push(attribute);
  }

  return offered;
}

/** The sort levels, less relevance while nothing is scored. */
export function listSortLevels(
  levels: readonly QuerySortLevel[],
  isScored: boolean,
): QuerySortLevel[] {
  const listed: QuerySortLevel[] = [];

  for (const level of levels) {
    if (isScored || level.field !== RELEVANCE_SORT) listed.push(level);
  }

  return listed;
}

/** The name of the option with a slug, else the slug itself. */
export function nameOf(
  options: readonly QueryCatalogOption[],
  slug: string,
): string {
  // Walked here: a call to findOption would deepen every caller's call stack.
  const pending = [...options];

  for (const option of pending) {
    if (option.slug === slug) return option.name;

    pending.push(...(option.children ?? []));
  }

  return slug;
}

/** An attribute newly failed may be asked again; one no longer listed has been. */
export function noteFailures(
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
export function setSlice<K extends QuerySliceKey>(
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
export function toChanges(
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

/** The default page size where offered, else the first size offered. */
export function toDefaultPageSize(sizes?: readonly number[]): number {
  return sizes === undefined || sizes.includes(DEFAULT_PAGE_SIZE)
    ? DEFAULT_PAGE_SIZE
    : (sizes[0] ?? DEFAULT_PAGE_SIZE);
}

/** One strip's fold, which the query keeps and no page resets. */
export function toFold(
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

/**
 * The query as the API takes it: no layout or display, the page named, and
 * the slices copied as plain mutable lists.
 */
export function toQueryInput(
  state: QueryState,
  pageSizes?: readonly number[],
): QueryInputShape {
  const { filtering, grouping, selecting, sorting, viewing } = state;
  const levels = listSortLevels(sorting?.levels ?? [], hasScoredRule(state));
  const clauses: QueryFilterNode[] = [];

  // Its callees call nothing, so that a component's call stack has room for it.
  for (const rule of filtering?.rules ?? []) {
    const { field, operator } = rule;

    if (isUnset(rule)) continue;

    if (operator !== "BETWEEN" && isNumberOperator(operator)) {
      // Leaving it out would show results it should have removed.
      throw new Error(`No filter node compares ${field}.`);
    }

    clauses.push(toClause(rule, operator, toSentValues(rule)));
  }

  return {
    ...(clauses.length === 0 ? {} : { filtering: { root: { and: clauses } } }),
    // Listed levels are their application's to send.
    ...(grouping?.levels === undefined
      ? {}
      : {
          grouping: {
            ...(grouping.filters === undefined
              ? {}
              : { filters: [...grouping.filters] }),
            levels: [...grouping.levels],
          },
        }),
    pagination: state.pagination ?? {
      page: 1,
      size: toDefaultPageSize(pageSizes),
    },
    ...(selecting === undefined
      ? {}
      : {
          selecting: {
            attributes: [...selecting.attributes],
          },
        }),
    // Sorting emptied of relevance is left out.
    ...(sorting === undefined ||
    (levels.length === 0 && sorting.levels.length > 0)
      ? {}
      : { sorting: { levels } }),
    ...(viewing === undefined ? {} : { viewing }),
  };
}

/** The query less a relevance sort that nothing scores for. */
export function toRankedQuery(next: QueryState): QueryState {
  const { sorting, ...unsorted } = next;

  if (sorting === undefined || hasScoredRule(next)) return next;

  const levels = listSortLevels(sorting.levels, false);

  if (levels.length === sorting.levels.length) return next;

  return levels.length === 0 ? unsorted : { ...next, sorting: { levels } };
}

// 🔏 Private Functions

/** Whether a rule has nothing to compare with, so is never sent. */
function isUnset({ values }: QueryFilterRule): boolean {
  return values.join("").trim() === "";
}

/** A rule with a value as the API's node, over the values it sends. */
function toClause(
  { field, negated }: QueryFilterRule,
  operator: QueryFilterCondition["operator"],
  values: string[],
): QueryFilterNode {
  const node = { condition: { field, operator, values } };

  return negated === true ? { not: node } : node;
}

/** A rule's values, less blank ones; a range's two bounds keep their places. */
function toSentValues({ operator, values }: QueryFilterRule): string[] {
  const sent: string[] = [];

  for (const value of values) {
    if (operator === "BETWEEN" || value.trim() !== "") sent.push(value);
  }

  return sent;
}
