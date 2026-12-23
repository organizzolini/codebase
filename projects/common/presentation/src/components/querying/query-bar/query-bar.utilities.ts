import {
  CATEGORY_PREFIX,
  DEFAULT_PAGE_SIZE,
  PAGE_KEEPING_SLICES,
  RELEVANCE_SORT,
  SCORED_OPERATORS,
} from "./query-bar.constants";

import type { QueryMenuNode } from "../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetOptions,
  QueryMenuModel,
  QueryStripFold,
} from "../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryBarStripProperties,
  QueryCatalogNodeOption,
  QueryCatalogOption,
  QueryFilterNode,
  QueryFilterRule,
  QueryFoldableStrip,
  QueryInputShape,
  QueryPickChanges,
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

    count += rule.operator === "BETWEEN" ? 1 : toSentValues(rule).length + 1;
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

/** The name of the option with a slug, at any depth, else the slug. */
export function nameOf(
  options: readonly QueryCatalogOption[],
  slug: string,
): string {
  // Its own walk, not `findOption`: its callers' call stacks have no room.
  for (const option of options) {
    if (option.slug === slug) return option.name;

    const beneath = nameOf(option.children ?? [], slug);

    if (beneath !== slug) return beneath;
  }

  return slug;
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

/** A menu's branch per attribute over its options, loaded on opening. */
export function toGroupNodes(
  attributes: readonly QueryAttribute[],
  checkable: boolean,
  failedAttributes: readonly string[] = [],
): QueryMenuNode[] {
  const options: QueryCatalogNodeOption[] = [];

  for (const attribute of attributes) {
    const offered = attribute.discrete?.options;
    const node = toPlainWhenFlat({
      checkable,
      children:
        offered === undefined
          ? undefined
          : toNodes(offered, `${attribute.slug}/`),
      label: attribute.name,
      lazy: offered === undefined,
      status: toLoadStatus(attribute, failedAttributes),
      value: attribute.slug,
    });

    options.push({ ...attribute, node });
  }

  return toNodes(options);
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

/** What an attribute's menu says while its options are absent. */
export function toLoadStatus(
  attribute: QueryAttribute | undefined,
  failedAttributes: readonly string[],
): string | undefined {
  if (attribute === undefined || attribute.discrete?.options !== undefined) {
    return undefined;
  }

  return failedAttributes.includes(attribute.slug)
    ? "Could not load"
    : "Loading…";
}

/** A menu's tree of the options, by category, valued `${prefix}${slug}`. */
export function toNodes(
  options: readonly QueryCatalogNodeOption[],
  prefix = "",
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];
  const branches = new Map<string, QueryMenuNode[]>();

  for (const option of options) {
    const { category, children, disabled, folder, icon, links, name, note } =
      option;
    const node: QueryMenuNode = {
      label: name,
      links,
      note,
      ...(disabled === undefined ? {} : { disabled }),
      ...(icon === undefined ? {} : { icon }),
      value: `${prefix}${option.slug}`,
      ...(children === undefined
        ? {}
        : {
            checkable: folder !== true,
            children: toNodes(children, prefix),
          }),
      ...option.node,
    };

    if (category === undefined) {
      nodes.push(node);
      continue;
    }

    let branch = branches.get(category);

    if (branch === undefined) {
      branch = [];
      branches.set(category, branch);
      nodes.push({
        children: branch,
        defaultOpen: true,
        label: category,
        value: `${CATEGORY_PREFIX}${prefix}${category}`,
      });
    }

    branch.push(node);
  }

  return nodes;
}

/** The node, without an ellipsis menu when no branch sits beneath it. */
export function toPlainWhenFlat(node: QueryMenuNode): QueryMenuNode {
  for (const child of node.children ?? []) {
    if (child.children !== undefined) {
      return node;
    }
  }

  return { ...node, plain: true };
}

/**
 * The query as the API takes it: no layout or display, the page named, and
 * the slices copied as plain mutable lists.
 */
export function toQueryInput(state: QueryState): QueryInputShape {
  const { filtering, grouping, selecting, sorting, viewing } = state;
  const levels = listSortLevels(sorting?.levels ?? [], hasScoredRule(state));
  const clauses: QueryFilterNode[] = [];

  // Its callees call nothing, so that a component's call stack has room for it.
  for (const rule of filtering?.rules ?? []) {
    if (!isUnset(rule)) clauses.push(toClause(rule, toSentValues(rule)));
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
  others.delete(current);

  return {
    items: toFree(items, others),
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

// 🔏 Private Functions

/** Whether a rule has nothing to compare with, so is never sent. */
function isUnset({ values }: QueryFilterRule): boolean {
  return values.join("").trim() === "";
}

/** A rule with a value as the API's node, over the values it sends. */
function toClause(
  { field, negated, operator }: QueryFilterRule,
  values: string[],
): QueryFilterNode {
  const node = { condition: { field, operator, values } };

  return negated === true ? { not: node } : node;
}

/** The nodes less others' picks, and less any category that empties. */
function toFree(
  nodes: readonly QueryMenuNode[],
  others: ReadonlySet<string>,
): QueryMenuNode[] {
  const free: QueryMenuNode[] = [];

  for (const node of nodes) {
    const children = node.children && toFree(node.children, others);
    const isEmptied =
      node.value.startsWith(CATEGORY_PREFIX) && children?.length === 0;

    if (!others.has(node.value) && !isEmptied) {
      free.push(children === undefined ? node : { ...node, children });
    }
  }

  return free;
}

/** A rule's values, less blank ones; a range's two bounds keep their places. */
function toSentValues({ operator, values }: QueryFilterRule): string[] {
  const sent: string[] = [];

  for (const value of values) {
    if (operator === "BETWEEN" || value.trim() !== "") sent.push(value);
  }

  return sent;
}
