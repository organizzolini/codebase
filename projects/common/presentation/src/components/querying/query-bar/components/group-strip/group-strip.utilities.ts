import {
  toLoadStatus,
  toNodes,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { CATEGORY_PREFIX } from "../../query-bar.constants";
import { findOption, toChanges } from "../../query-bar.utilities";

import type { QueryMenuNode } from "../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetModel,
  QueryFacetOptions,
} from "../../../query-strip/query-strip.types";
import type {
  QueryCatalogGroup,
  QueryCatalogNodeOption,
  QueryPickChanges,
  QueryState,
} from "../../query-bar.types";
import type {
  LevelCapabilities,
  LevelFacetContext,
  LevelPicks,
} from "./group-strip.types";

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
  changes: Readonly<QueryPickChanges>,
): LevelPicks {
  return toPicks(picks, ...toToggleOrder(changes));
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
  const { catalog, failedGroups, filters, handlers, level, onChanges } =
    context;
  const { levels, limit, onLevels, onLoadFilters, options, others } = context;
  const group = findOption(catalog.groups, level);
  const chosen: string[] = [];
  const names: string[] = [];

  for (const filter of filters) {
    if (filter.startsWith(`${level}/`)) {
      chosen.push(filter);
      const slug = filter.slice(level.length + 1);

      names.push(findOption(group?.filters ?? [], slug)?.name ?? slug);
    }
  }

  const name = group?.name ?? level;
  const label = names.length === 0 ? name : `${name}: ${names.join(", ")}`;

  const filterNodes = toNodes(group?.filters ?? [], `${level}/`);
  const status = toLoadStatus(group, failedGroups);

  return {
    closeOnPick: (next) => findSwitch(next) !== undefined,
    icon: group?.icon,
    key: level,
    label,
    menu: {
      items: toSwitchItems(filterNodes, status, others),
      limit,
      multiple: true,
      onValueChange: (next) => {
        const other = findSwitch(next);

        if (other === undefined) {
          onChanges(toChanges(chosen, next));
        } else {
          // The level's filters leave with its group.
          onLevels(levels.map((entry) => (entry === level ? other : entry)));
        }
      },
      status,
      value: chosen,
      verb: "Group",
      ...(group?.placeholder === undefined
        ? {}
        : { placeholder: group.placeholder }),
    },
    onOpen: () => {
      onLoadFilters?.(level);
    },
    options: {
      ...options,
      ...toLevelHandlers(levels.indexOf(level), handlers),
    },
    title: label,
  };
}

/** A level's Collapse all and Expand all, each only where it can act. */
export function toLevelHandlers(
  level: number,
  handlers: Readonly<LevelCapabilities>,
): Pick<QueryFacetOptions, "onCollapseAll" | "onExpandAll"> {
  const { canCollapse, canExpand, onCollapseAll, onExpandAll } = handlers;

  return {
    onCollapseAll:
      onCollapseAll && canCollapse?.(level) !== false
        ? () => {
            onCollapseAll(level);
          }
        : undefined,
    onExpandAll:
      onExpandAll && canExpand?.(level) !== false
        ? () => {
            onExpandAll(level);
          }
        : undefined,
  };
}

/** The opener's branches, each partial when anything beneath is picked. */
export function toPartialNodes(
  groups: readonly QueryMenuNode[],
  picked: readonly string[],
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  for (const node of groups) {
    const children = node.children && toPartialNodes(node.children, picked);
    let partial = picked.some((entry) => entry.startsWith(`${node.value}/`));

    for (const child of children ?? []) {
      partial ||= child.partial === true || picked.includes(child.value);
    }

    nodes.push({ ...node, ...(children && { children }), partial });
  }

  return nodes;
}

/** The levels and filters after each `group/filter` or group box pick in turn. */
export function toPicks(
  picks: LevelPicks,
  ...toggled: readonly string[]
): LevelPicks {
  const filters = new Set(picks.filters);
  const levels = new Set(picks.levels);

  for (const value of toggled) {
    const [group = "", slug] = value.split("/");

    if (slug === undefined) {
      let isNarrowed = false;

      for (const filter of filters) {
        if (filter.startsWith(`${group}/`)) {
          filters.delete(filter);
          isNarrowed = true;
        }
      }

      // The box of a narrowed level widens it; any other adds or removes.
      if (!isNarrowed && !levels.delete(group)) {
        levels.add(group);
      }
    } else {
      levels.add(group);

      if (!filters.delete(value)) {
        filters.add(value);
      }
    }
  }

  return { filters: [...filters], levels: [...levels] };
}

/** A radio per group no level holds, nested as the groups are. */
export function toSwitchNodes(
  groups: readonly QueryCatalogGroup[],
  levels: readonly string[],
): QueryMenuNode[] {
  const options: QueryCatalogNodeOption[] = [];

  for (const group of groups) {
    const nested = toSwitchNodes(group.children ?? [], levels);
    const isFree = group.folder !== true && !levels.includes(group.slug);
    const node = {
      checkable: isFree,
      children: nested.length === 0 ? undefined : nested,
      label: group.name,
      plain: true,
      radio: true,
      value: group.slug,
    };

    // A group with nothing to pick, itself or beneath, is left out.
    if (isFree || nested.length > 0) {
      options.push({ ...group, node });
    }
  }

  return toNodes(options);
}

/**
 * The order to toggle changes in: a group's box goes after its filters leave,
 * and before any arrive, which it would clear.
 */
export function toToggleOrder({
  added,
  removed,
}: Readonly<QueryPickChanges>): string[] {
  const leaving: string[] = [];
  const boxes: string[] = [];
  const arriving: string[] = [];

  for (const value of removed) {
    (value.includes("/") ? leaving : boxes).push(value);
  }

  for (const value of added) {
    if (value.includes("/")) {
      arriving.push(value);
    }
  }

  for (const value of added) {
    if (!value.includes("/")) {
      boxes.push(value);
    }
  }

  return [...leaving, ...boxes, ...arriving];
}

// 🔏 Private Functions

/** The group a pick switches to: filters alone are valued under a group. */
function findSwitch(next: readonly string[]): string | undefined {
  return next.find((value) => !value.includes("/"));
}

/** A level's filters, then a closed branch of the groups to switch to. */
function toSwitchItems(
  filters: QueryMenuNode[],
  status: string | undefined,
  others: readonly QueryMenuNode[],
): QueryMenuNode[] {
  if (others.length === 0) {
    return filters;
  }

  // A tree says its status only when empty, which this branch prevents.
  const said =
    status === undefined
      ? []
      : [
          {
            disabled: true,
            label: status,
            value: `${CATEGORY_PREFIX}status`,
          },
        ];

  return [
    ...said,
    ...filters,
    {
      children: others,
      label: "Switch group",
      plain: true,
      value: `${CATEGORY_PREFIX}switch`,
    },
  ];
}
