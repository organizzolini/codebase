import { DEFAULT_PAGE_SIZE, PAGE_KEEPING_SLICES } from "./query-bar.constants";

import type { QueryMenuNode } from "../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetModel,
  QueryFacetOptions,
  QueryMenuModel,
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
  QuerySliceKey,
  QueryState,
} from "./query-bar.types";

// 🌎 Public Functions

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
  for (const option of options) {
    if (option.slug === slug) {
      return option.name;
    }
  }

  return slug;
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

/** A menu's branch per group over its filters, loaded on opening. */
export function toGroupNodes(
  groups: readonly QueryCatalogGroup[],
  checkable: boolean,
  failedGroups: readonly string[] = [],
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  for (const group of groups) {
    nodes.push({
      checkable,
      children:
        group.filters === undefined
          ? undefined
          : toNodes(group.filters, `${group.slug}/`),
      label: group.name,
      lazy: group.filters === undefined,
      links: group.links,
      note: group.note,
      status: toLoadStatus(group, failedGroups),
      value: group.slug,
    });
  }

  return nodes;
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

/** What a group's menu says while its filters are absent. */
export function toLoadStatus(
  group: QueryCatalogGroup | undefined,
  failedGroups: readonly string[],
): string | undefined {
  if (group === undefined || group.filters !== undefined) {
    return undefined;
  }

  return failedGroups.includes(group.slug) ? "Could not load" : "Loading…";
}

/** A menu's tree of the options, a leaf each, valued by `${prefix}${slug}`. */
export function toNodes(
  options: readonly QueryCatalogOption[],
  prefix = "",
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  for (const option of options) {
    nodes.push({
      label: option.name,
      links: option.links,
      note: option.note,
      value: `${prefix}${option.slug}`,
    });
  }

  return nodes;
}

/** A button per pick that removes it, handing the others to a handler. */
export function toPickFacets(
  picks: readonly { name: string; value: string }[],
  onChange: (values: string[]) => void,
): QueryFacetModel[] {
  const facets: QueryFacetModel[] = [];

  for (const pick of picks) {
    const others: string[] = [];

    for (const other of picks) {
      if (other.value !== pick.value) {
        others.push(other.value);
      }
    }

    facets.push({
      key: pick.value,
      label: pick.name,
      onPress: () => {
        onChange(others);
      },
      title: `Remove ${pick.name}`,
    });
  }

  return facets;
}

/**
 * The query as the API takes it: no layout or display, the page named, and
 * the slices copied as plain mutable lists.
 */
export function toQueryInput(state: QueryState): QueryInputShape {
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
    pagination: state.pagination ?? { page: 1, size: DEFAULT_PAGE_SIZE },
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

/**
 * The single-pick menu that replaces one pick: it offers no other pick, and
 * picking the current one again changes nothing.
 */
export function toReplaceMenu(
  items: readonly QueryMenuNode[],
  picks: Readonly<{ current: string; picked: readonly string[] }>,
  onReplace: (next: string) => void,
): QueryMenuModel {
  const { current, picked } = picks;
  const others = new Set(picked);
  const free: QueryMenuNode[] = [];
  others.delete(current);

  // A loop rather than nested callbacks keeps the call stacks shallow.
  for (const node of items) {
    if (!others.has(node.value)) {
      free.push({
        ...node,
        children: node.children?.filter((leaf) => !others.has(leaf.value)),
      });
    }
  }

  return {
    items: free,
    multiple: false,
    onValueChange: toSingle((next) => {
      if (next !== current) {
        onReplace(next);
      }
    }),
    value: [current],
  };
}

/** Hands a single-pick menu's one value to a handler. */
export function toSingle(
  onPick: (value: string) => void,
): (values: string[]) => void {
  return (values) => {
    for (const value of values.slice(0, 1)) {
      onPick(value);
    }
  };
}

/** The one value a pick added or took away, if any. */
export function toToggled(
  previous: readonly string[],
  next: readonly string[],
): string | undefined {
  return (
    next.find((value) => !previous.includes(value)) ??
    previous.find((value) => !next.includes(value))
  );
}

// 🔏 Private Functions

/** A rule as the API's nodes: none while it names no filter or bound. */
function toClauses(rule: QueryFilterRule): QueryFilterNode[] {
  if ("field" in rule) {
    return rule.start === undefined && rule.end === undefined
      ? []
      : [{ range: { ...rule } }];
  }

  const filters = rule.filters.map((slug) => ({
    filter: `${rule.group}/${slug}`,
  }));

  if (filters.length === 0) {
    return [];
  }

  return [rule.operator === "any" ? { or: filters } : { not: { or: filters } }];
}
