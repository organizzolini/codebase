import {
  toLoadStatus,
  toNodes,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { findOption, toChanges } from "../../query-bar.utilities";

import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetModel,
  QueryFacetOptions,
  QueryMenuModel,
} from "../../../query-strip/query-strip.types";
import type {
  QueryCatalog,
  QueryCatalogLimits,
  QueryPickChanges,
  QueryPickLook,
} from "../../query-bar.types";
import type {
  LevelCapabilities,
  LevelDraft,
  LevelFacetContext,
  LevelRules,
  TreeContext,
} from "./group-strip.types";

// 🌎 Public Functions

/**
 * The levels after ticks: each joins its group's level, preferring the one
 * picked from, else adds a level; group boxes replace filters.
 */
export function toAddedLevels(
  levels: readonly (readonly string[])[],
  added: readonly string[],
  { at, findGroup }: Readonly<LevelRules>,
): string[][] {
  const next = levels.map((level) => [...level]);
  const here = at === undefined ? undefined : next[at];
  const draft = { after: at ?? next.length - 1, here, levels: next };
  // Looked up once, so that placing a slug calls nothing further.
  const groups = new Map<string, string>();

  for (const slug of [...next.flat(), ...added]) {
    groups.set(slug, findGroup(slug)?.slug ?? slug);
  }

  // Groups arrive before filters, which a group's box would clear.
  for (const slug of [
    ...added.filter((entry) => groups.get(entry) === entry),
    ...added.filter((entry) => groups.get(entry) !== entry),
  ]) {
    placeSlug(draft, slug, groups);
  }

  return next.filter((level) => level.length > 0);
}

/** A bulk pick's changes, where a group dropped takes its filters too. */
export function toBulkChanges(
  ticked: readonly string[],
  next: readonly string[],
  findGroup: LevelRules["findGroup"],
): QueryPickChanges {
  // A narrowed group counts as picked, so that a bulk pick keeps its filters.
  const counted = new Set(ticked);

  for (const slug of ticked) {
    counted.add(findGroup(slug)?.slug ?? slug);
  }

  const { added, removed } = toChanges([...counted], next);
  const cleared = ticked.filter((slug) =>
    removed.includes(findGroup(slug)?.slug ?? slug),
  );

  return { added, removed: [...new Set([...removed, ...cleared])] };
}

/** A level's facet: its name, its menu and its options. */
export function toLevelFacet(context: LevelFacetContext): QueryFacetModel {
  const { failedGroups, level, look, onLoadFilters, rules } = context;
  const { at, findGroup } = rules;
  const [first = ""] = level;
  const group = findGroup(first);
  // A level of one group lists its filters, the group itself not ticked.
  const chosen: string[] = [];

  // A loop rather than a callback keeps the call stacks shallow.
  for (const slug of level) {
    if (slug !== group?.slug) chosen.push(slug);
  }

  const status = toLoadStatus(group, failedGroups);

  return {
    icon: look.icon,
    key: group?.slug ?? first,
    label: look.name,
    menu: context.treeMenu ?? {
      items: toNodes(group?.filters ?? [], group?.levelPrefix),
      limit: context.limit,
      multiple: true,
      onValueChange: (next) => {
        context.onChanges(toChanges(chosen, next), at);
      },
      status,
      value: chosen,
      verb: "Group",
      ...(group?.placeholder === undefined
        ? {}
        : { placeholder: group.placeholder }),
    },
    onOpen: () => {
      for (const slug of level) {
        onLoadFilters?.(findGroup(slug)?.slug ?? slug);
      }
    },
    options: {
      ...context.options,
      ...toLevelHandlers(context.indexes, context.handlers),
    },
    title: look.title ?? look.name,
  };
}

/** Collapse all and Expand all over some levels, where either can act. */
export function toLevelHandlers(
  levels: readonly number[],
  handlers: Readonly<LevelCapabilities>,
): Pick<QueryFacetOptions, "onCollapseAll" | "onExpandAll"> {
  const { canCollapse, canExpand, onCollapseAll, onExpandAll } = handlers;
  const collapsible: number[] = [];
  const opening: number[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const level of levels) {
    if (canCollapse?.(level) !== false) collapsible.push(level);
    if (canExpand?.(level) !== false) opening.push(level);
  }

  return {
    onCollapseAll:
      onCollapseAll && collapsible.length > 0
        ? () => {
            for (const level of collapsible) onCollapseAll(level);
          }
        : undefined,
    onExpandAll:
      onExpandAll && opening.length > 0
        ? () => {
            for (const level of opening) onExpandAll(level);
          }
        : undefined,
  };
}

/** The most levels and filters a grouping takes, asked of additions. */
export function toLevelLimit(
  levels: readonly (readonly string[])[],
  rules: Readonly<LevelRules>,
  limits: Readonly<QueryCatalogLimits> = {},
): QueryMenuLimit | undefined {
  const { groupingFilters, groupingLevels } = limits;
  // A group's own box adds no filter, so only a filter is capped.
  const listFilters = (slugs: readonly string[]): string[] =>
    slugs.filter((slug) => (rules.findGroup(slug)?.slug ?? slug) !== slug);

  if (groupingFilters === undefined && groupingLevels === undefined) {
    return undefined;
  }

  const count = groupingLevels ?? Number.POSITIVE_INFINITY;
  const filters = groupingFilters ?? Number.POSITIVE_INFINITY;

  return {
    blocks: (added) => {
      const next = toAddedLevels(levels, added, rules);

      return (
        next.length > Math.max(count, levels.length) ||
        (listFilters(added).length > 0 &&
          listFilters(next.flat()).length > filters)
      );
    },
    reason: [
      ...(groupingLevels === undefined
        ? []
        : [`Level limit for this grouping: ${groupingLevels}.`]),
      ...(groupingFilters === undefined
        ? []
        : [`Filter limit reached for this grouping: ${groupingFilters}.`]),
    ].join(" "),
  };
}

/** A level's name and icon: the catalog's, else its groups and filters. */
export function toLevelLook(
  catalog: QueryCatalog,
  level: readonly string[],
  findGroup: LevelRules["findGroup"],
): QueryPickLook {
  const described = catalog.describeLevel?.(level);

  if (described !== undefined) {
    return described;
  }

  const parts = new Map<string, string[]>();

  for (const slug of level) {
    const group = findGroup(slug);
    const name = group?.name ?? slug;
    const names = parts.get(name) ?? [];

    parts.set(name, names);

    if (group !== undefined && group.slug !== slug) {
      const filter = slug.slice(group.levelPrefix?.length ?? 0);

      names.push(findOption(group.filters ?? [], filter)?.name ?? filter);
    }
  }

  const labels: string[] = [];

  for (const [name, names] of parts) {
    labels.push(names.length === 0 ? name : `${name}: ${names.join(", ")}`);
  }

  return { icon: findGroup(level[0] ?? "")?.icon, name: labels.join(", ") };
}

/** The tree's branches, each partial when anything beneath is picked. */
export function toPartialNodes(
  nodes: readonly QueryMenuNode[],
  picked: readonly string[],
  narrowed: ReadonlySet<string>,
): QueryMenuNode[] {
  const marked: QueryMenuNode[] = [];

  for (const node of nodes) {
    const children =
      node.children && toPartialNodes(node.children, picked, narrowed);
    // A group is narrowed by a filter it may not have loaded.
    let partial = narrowed.has(node.value);

    for (const child of children ?? []) {
      partial ||= child.partial === true || picked.includes(child.value);
    }

    marked.push({ ...node, ...(children && { children }), partial });
  }

  return marked;
}

/** The levels less what was cleared; an emptied group's level widens to it. */
export function toRemovedLevels(
  levels: readonly (readonly string[])[],
  removed: readonly string[],
  { at, findGroup, wholeTree }: Readonly<LevelRules>,
): string[][] {
  const next = levels.map((level) => [...level]);
  const from = at === undefined ? next : next.slice(at, at + 1);
  const groups = new Map<string, string>();

  for (const slug of [...next.flat(), ...removed]) {
    groups.set(slug, findGroup(slug)?.slug ?? slug);
  }

  // Filters leave before groups, so that a level cleared of both goes.
  for (const slug of [
    ...removed.filter((entry) => groups.get(entry) !== entry),
    ...removed.filter((entry) => groups.get(entry) === entry),
  ]) {
    const group = groups.get(slug) ?? slug;

    for (const level of from) {
      const index = level.indexOf(slug);

      if (index === -1) continue;

      level.splice(index, 1);

      const isLast = level.length === 0 && !wholeTree && group !== slug;

      if (isLast && next.flat().every((held) => groups.get(held) !== group)) {
        level.push(group);
      }
    }
  }

  return next.filter((level) => level.length > 0);
}

/** The whole tree, ticking what the picked level holds, else what any does. */
export function toTreeMenu(context: Readonly<TreeContext>): QueryMenuModel {
  const { levels, onChanges, rules } = context;
  const { at, findGroup } = rules;
  const ticked = [...new Set(at === undefined ? levels.flat() : levels[at])];
  const narrowed = new Set<string>();

  for (const slug of ticked) {
    const group = findGroup(slug)?.slug ?? slug;

    if (group !== slug) narrowed.add(group);
  }

  return {
    items: toPartialNodes(context.nodes, ticked, narrowed),
    limit: toLevelLimit(levels, rules, context.limits),
    multiple: true,
    onExpand: context.onLoadFilters,
    onValueChange: (next) => {
      onChanges(toChanges(ticked, next), at);
    },
    relations: {
      onValueChange: (next) => {
        onChanges(toBulkChanges(ticked, next, findGroup), at);
      },
      value: [...new Set([...ticked, ...narrowed])],
    },
    value: ticked,
    verb: "Group",
  };
}

// 🔏 Private Functions

/** Moves a slug into the level holding its group, else into a new one. */
function placeSlug(
  draft: LevelDraft,
  slug: string,
  groups: ReadonlyMap<string, string>,
): void {
  const group = groups.get(slug);
  const isWhole = group === slug;
  // The picked level where it holds the group, else the first or last that does.
  let target: string[] | undefined;

  for (const level of draft.levels) {
    for (const held of level) {
      const isPreferred =
        level === draft.here ||
        target === undefined ||
        (!isWhole && target !== draft.here);

      if (groups.get(held) === group && isPreferred) target = level;
    }
  }

  // A slug sits in one level, and a group's box stands for its filters.
  for (const level of draft.levels) {
    for (const held of level.splice(0)) {
      const isReplaced = isWhole
        ? groups.get(held) === group
        : level === target && held === group;

      if (held !== slug && !isReplaced) level.push(held);
    }
  }

  if (target === undefined) {
    draft.after += 1;
    draft.levels.splice(draft.after, 0, [slug]);
  } else {
    target.push(slug);
  }
}
