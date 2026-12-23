import { DEFAULT_PAGE_SIZE, PAGE_KEEPING_SLICES } from "./query-bar.constants";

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
    if ("field" in rule) {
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
export function listNamedGroups(value: QueryState): string[] {
  const named = new Set<string>();

  for (const reference of value.grouping?.filters ?? []) {
    named.add(reference.slice(0, reference.indexOf("/")));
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
 * The query as the API takes it: no layout or display, the page named, and
 * the slices copied as plain mutable lists.
 */
export function toQueryInput(
  state: QueryState,
  pageSizes?: readonly number[],
): QueryInputShape {
  const { filtering, grouping, selecting, sorting, viewing } = state;
  const clauses: QueryFilterNode[] = [];

  for (const rule of filtering?.rules ?? []) {
    clauses.push(...toClauses(rule));
  }

  return {
    ...(clauses.length === 0 ? {} : { filtering: { root: { and: clauses } } }),
    ...(grouping === undefined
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
            fields: [...selecting.fields],
            tags: [...selecting.tags],
          },
        }),
    ...(sorting === undefined
      ? {}
      : { sorting: { levels: [...sorting.levels] } }),
    ...(viewing === undefined ? {} : { viewing }),
  };
}

// 🔏 Private Functions

/** A rule as the API's nodes: none while it names no filter or bound. */
function toClauses(rule: QueryFilterRule): QueryFilterNode[] {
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
