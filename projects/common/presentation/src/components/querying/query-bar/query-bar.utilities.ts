import {
  DEFAULT_PAGE_SIZE,
  NUMBER_OPERATORS,
  PAGE_KEEPING_SLICES,
} from "./query-bar.constants";

import type {
  QueryFacetOptions,
  QueryStripFold,
} from "../query-strip/query-strip.types";
import type {
  QueryBarStripProperties,
  QueryCatalogGroup,
  QueryCatalogOption,
  QueryFilterNode,
  QueryFilterRule,
  QueryFoldableStrip,
  QueryInputShape,
  QueryPickChanges,
  QuerySliceKey,
  QueryState,
} from "./query-bar.types";

// 🌎 Public Functions

/** How many nodes the API's filter tree of the rules holds. */
export function countFilterNodes(rules: readonly QueryFilterRule[]): number {
  let count = 0;

  for (const rule of rules) {
    if ("values" in rule) {
      if (rule.values.length >= NUMBER_OPERATORS[rule.operator].count) {
        count += 1;
      }
    } else if ("field" in rule) {
      // Outside puts its range under a `not`.
      if (rule.start !== undefined || rule.end !== undefined) {
        count += rule.outside === true ? 2 : 1;
      }
    } else if (rule.filters.length > 0) {
      // Its filters under an `or`, which `none` puts under a `not`.
      count += rule.filters.length + (rule.operator === "any" ? 1 : 2);
    }
  }

  return count === 0 ? 0 : count + 1;
}

/** The option with a slug, at any depth. */
export function findOption<
  T extends { children?: readonly T[] | undefined; slug: string },
>(options: readonly T[], slug: string): T | undefined {
  for (const option of options) {
    const found =
      option.slug === slug ? option : findOption(option.children ?? [], slug);

    if (found !== undefined) {
      return found;
    }
  }

  return undefined;
}

/** The groups with every group nested beneath them. */
export function listGroups(
  groups: readonly QueryCatalogGroup[],
): QueryCatalogGroup[] {
  const found = [...groups];

  // The loop also reaches what it appends.
  for (const group of found) {
    found.push(...(group.children ?? []));
  }

  return found;
}

/** The groups a query names filters of, whose names need loading. */
export function listNamedGroups(
  value: QueryState,
  findGroup: (slug: string) => QueryCatalogGroup | undefined,
): string[] {
  const named = new Set<string>();

  for (const slug of value.grouping?.levels.flat() ?? []) {
    const group = findGroup(slug);

    if (group !== undefined && group.slug !== slug) {
      named.add(group.slug);
    }
  }

  for (const rule of value.filtering?.rules ?? []) {
    if ("group" in rule && rule.filters.length > 0) {
      named.add(rule.group);
    }
  }

  return [...named];
}

/** The name of the option with a slug, else the slug itself. */
export function nameOf(
  options: readonly QueryCatalogOption[],
  slug: string,
): string {
  return findOption(options, slug)?.name ?? slug;
}

/** A group newly failed may be asked again; one no longer listed has been. */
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

/**
 * Finds the group a level's slug belongs to: itself, or its filter's, loaded or not.
 */
export function toFindGroup(
  groups: readonly QueryCatalogGroup[],
): (slug: string) => QueryCatalogGroup | undefined {
  // Walked here rather than by `listGroups`, to keep the call stacks shallow.
  const all = [...groups];

  for (const group of all) all.push(...(group.children ?? []));

  const known = new Map<string, QueryCatalogGroup>();

  for (const group of all) {
    const pending = [...(group.filters ?? [])];

    // The loop also reaches what it appends.
    for (const filter of pending) {
      known.set(`${group.levelPrefix ?? ""}${filter.slug}`, group);
      pending.push(...(filter.children ?? []));
    }
  }

  // Last, so that a group's own slug is the group.
  for (const group of all) {
    known.set(group.slug, group);
  }

  return (slug) =>
    known.get(slug) ??
    all.find(
      (group) =>
        group.levelPrefix !== undefined && slug.startsWith(group.levelPrefix),
    );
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
 * The move, only and remove handlers of one item of a list, each undefined
 * where it can do nothing.
 */
export function toListOptions<T>(
  items: readonly T[],
  index: number,
  onChange: (next: T[]) => void,
): Pick<
  QueryFacetOptions,
  "onMoveLeft" | "onMoveRight" | "onOnly" | "onRemove"
> {
  const moveTo = (target: number): (() => void) | undefined =>
    target < 0 || target >= items.length
      ? undefined
      : () => {
          const next = [...items];

          next.splice(target, 0, ...next.splice(index, 1));
          onChange(next);
        };

  return {
    onMoveLeft: moveTo(index - 1),
    onMoveRight: moveTo(index + 1),
    onOnly:
      items.length > 1
        ? () => {
            onChange(items.slice(index, index + 1));
          }
        : undefined,
    onRemove: () => {
      onChange(items.filter((_item, other) => other !== index));
    },
  };
}

/**
 * The query as the API takes it, less the selection, whose shape is the caller's.
 */
export function toQueryInput(
  state: QueryState,
  pageSizes?: readonly number[],
): QueryInputShape {
  const { filtering, grouping, sorting, viewing } = state;
  const clauses: QueryFilterNode[] = [];

  for (const rule of filtering?.rules ?? []) {
    clauses.push(...toClauses(rule));
  }

  return {
    ...(clauses.length === 0 ? {} : { filtering: { root: { and: clauses } } }),
    ...(grouping === undefined
      ? {}
      : { grouping: { levels: grouping.levels.map((level) => [...level]) } }),
    pagination: state.pagination ?? {
      page: 1,
      size: toDefaultPageSize(pageSizes),
    },
    ...(sorting === undefined
      ? {}
      : { sorting: { levels: [...sorting.levels] } }),
    ...(viewing === undefined ? {} : { viewing }),
  };
}

// 🔏 Private Functions

/** A rule as the API's nodes: none while it names no filter, bound or value. */
function toClauses(rule: QueryFilterRule): QueryFilterNode[] {
  if ("values" in rule) {
    if (rule.values.length < NUMBER_OPERATORS[rule.operator].count) {
      return [];
    }

    // Leaving it out would show results it should have removed.
    throw new Error(`No filter node compares ${rule.field}.`);
  }

  if ("field" in rule) {
    const { outside, ...range } = rule;

    if (range.start === undefined && range.end === undefined) {
      return [];
    }

    return [outside === true ? { not: { range } } : { range }];
  }

  const filters = rule.filters.map((slug) => ({
    filter: `${rule.group}/${slug}`,
  }));

  if (filters.length === 0) {
    return [];
  }

  return [rule.operator === "any" ? { or: filters } : { not: { or: filters } }];
}
