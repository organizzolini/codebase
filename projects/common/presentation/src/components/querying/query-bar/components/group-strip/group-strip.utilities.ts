import { CATEGORY_PREFIX } from "../../query-bar.constants";
import {
  nameOf,
  toChanges,
  toLoadStatus,
  toNodes,
} from "../../query-bar.utilities";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { QueryPickChanges, QueryState } from "../../query-bar.types";
import type { LevelFacetContext, LevelPicks } from "./group-strip.types";

// 🌎 Public Functions

/** A bulk pick's changes, where a level dropped takes its filters with it. */
export function toBulkChanges(
  { filters, levels }: LevelPicks,
  next: readonly string[],
): QueryPickChanges {
  const { added, removed } = toChanges([...levels, ...filters], next);
  const cleared = filters.filter((filter) =>
    removed.includes(filter.slice(0, filter.indexOf("/"))),
  );

  return { added, removed: [...new Set([...removed, ...cleared])] };
}

/** The levels and filters after several picks are added and taken away. */
export function toChangedPicks(
  picks: LevelPicks,
  { added, removed }: Readonly<QueryPickChanges>,
): LevelPicks {
  // A group's box goes after its filters leave, and before any arrive,
  // which it would clear.
  const ordered = [
    ...removed.filter((value) => isFilter(value)),
    ...removed.filter((value) => isBox(value)),
    ...added.filter((value) => isBox(value)),
    ...added.filter((value) => isFilter(value)),
  ];
  let next = picks;

  for (const value of ordered) {
    next = toPicks(next, value);
  }

  return next;
}

/** The grouping of some levels, keeping only their filters. */
export function toGrouping({
  filters,
  levels,
}: LevelPicks): QueryState["grouping"] {
  const kept: string[] = [];

  for (const filter of filters) {
    if (levels.includes(filter.slice(0, filter.indexOf("/")))) {
      kept.push(filter);
    }
  }

  if (levels.length === 0) {
    return undefined;
  }

  return { ...(kept.length === 0 ? {} : { filters: kept }), levels };
}

/** A level's facet: its filters' names, their menu and its options. */
export function toLevelFacet(context: LevelFacetContext): QueryFacetModel {
  const { catalog, failedGroups, filters, level, onChanges, options } = context;
  const { limit, onLoadFilters } = context;
  const group = catalog.groups.find((entry) => entry.slug === level);
  const chosen: string[] = [];
  const names: string[] = [];

  for (const filter of filters) {
    if (filter.startsWith(`${level}/`)) {
      chosen.push(filter);
      names.push(nameOf(group?.filters ?? [], filter.slice(level.length + 1)));
    }
  }

  const name = nameOf(catalog.groups, level);
  const label = names.length === 0 ? name : `${name}: ${names.join(", ")}`;

  return {
    icon: group?.icon,
    key: level,
    label,
    menu: {
      items: toNodes(group?.filters ?? [], `${level}/`),
      limit,
      multiple: true,
      onValueChange: (next) => {
        onChanges(toChanges(chosen, next));
      },
      status: toLoadStatus(group, failedGroups),
      value: chosen,
      verb: "Group",
    },
    onOpen: () => {
      onLoadFilters?.(level);
    },
    options,
    title: label,
  };
}

/** The opener's branches, each partial when a filter narrows it. */
export function toPartialNodes(
  groups: readonly QueryMenuNode[],
  filters: readonly string[],
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  for (const node of groups) {
    // A category is no group: its groups are marked instead.
    if (node.value.startsWith(CATEGORY_PREFIX)) {
      const children = toPartialNodes(node.children ?? [], filters);

      nodes.push({ ...node, children });
      continue;
    }

    let partial = false;

    for (const filter of filters) {
      partial ||= filter.startsWith(`${node.value}/`);
    }

    nodes.push({ ...node, partial });
  }

  return nodes;
}

/** The levels and filters after a `group/filter` or group box pick. */
export function toPicks(picks: LevelPicks, toggled: string): LevelPicks {
  const { filters, levels } = picks;
  const [group = "", slug] = toggled.split("/");
  const nextFilters = new Set(filters);
  const nextLevels = new Set(levels);

  if (slug === undefined) {
    let isNarrowed = false;

    for (const filter of filters) {
      if (filter.startsWith(`${group}/`)) {
        nextFilters.delete(filter);
        isNarrowed = true;
      }
    }

    // The box of a narrowed level widens it; any other adds or removes.
    if (!isNarrowed && !nextLevels.delete(group)) {
      nextLevels.add(group);
    }
  } else {
    nextLevels.add(group);

    if (!nextFilters.delete(toggled)) {
      nextFilters.add(toggled);
    }
  }

  return { filters: [...nextFilters], levels: [...nextLevels] };
}

// 🔏 Private Functions

/** Whether a value is a group's box, not one of its filters. */
function isBox(value: string): boolean {
  return !value.includes("/");
}

/** Whether a value is a filter's, as `group/filter`. */
function isFilter(value: string): boolean {
  return value.includes("/");
}
