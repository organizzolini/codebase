import {
  findDiscrete,
  nameOf,
  toLoadStatus,
  toNodes,
  toToggled,
} from "../../query-bar.utilities";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { QueryState } from "../../query-bar.types";
import type { LevelFacetContext, LevelPicks } from "./group-strip.types";

// 🌎 Public Functions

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
  const { catalog, failedAttributes, filters, level, onToggle, options } =
    context;
  const { limit, onLoadOptions } = context;
  const group = findDiscrete(catalog.attributes, level);
  const offered = group?.discrete?.options ?? [];
  const chosen: string[] = [];
  const names: string[] = [];

  for (const filter of filters) {
    if (filter.startsWith(`${level}/`)) {
      chosen.push(filter);
      names.push(nameOf(offered, filter.slice(level.length + 1)));
    }
  }

  const name = nameOf(catalog.attributes, level);
  const label = names.length === 0 ? name : `${name}: ${names.join(", ")}`;

  return {
    key: level,
    label,
    menu: {
      items: toNodes(offered, `${level}/`),
      limit,
      multiple: true,
      onValueChange: (next) => {
        onToggle(toToggled(chosen, next));
      },
      status: toLoadStatus(group, failedAttributes),
      value: chosen,
    },
    onOpen: () => {
      onLoadOptions?.(level);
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
