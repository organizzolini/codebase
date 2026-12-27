import {
  CATEGORY_PREFIX,
  FOLDER_PREFIX,
} from "../../../../../../query-bar.constants";
import type {
  QueryMenuLimit,
  QueryMenuNode,
} from "../../../../../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetModel,
  QueryFacetOptions,
} from "../../../../../../../query-strip/query-strip.types";
import type {
  QueryCatalogLimits,
  QueryPickChanges,
  QueryState,
} from "../../../../../../query-bar.types";
import type {
  LevelCapabilities,
  LevelFacetContext,
  LevelPicks,
} from "../../group-strip.types";
import { useQueryCatalog } from "../../../../../../hooks/use-query-catalog/use-query-catalog";
import { useMenuNodes } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import type { UseQueryCatalogResult } from "../../../../../../hooks/use-query-catalog/use-query-catalog.types";
import type { UseMenuNodesResult } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.types";
import { useCallback } from "react";
import type { UseGroupingResult } from "./use-grouping.types";

// 🧩 Hook

/**
 * DOC:use-grouping
 */
export function useGrouping(): UseGroupingResult {
  // 🪝 Hooks
  const { findDiscrete, nameOf, toChanges } = useQueryCatalog();
  const { toLoadStatus, toNodes } = useMenuNodes();

  // 🏗 Setup

  // 💪 Handlers
  const toBulkChanges = useCallback(
    (options: LevelPicks, next: readonly string[]): QueryPickChanges =>
      toBulkChangesUsing(toChanges, options, next),
    [toChanges],
  );
  const toLevelFacet = useCallback(
    (context: LevelFacetContext): QueryFacetModel =>
      toLevelFacetUsing(
        findDiscrete,
        nameOf,
        toChanges,
        toLoadStatus,
        toNodes,
        context,
      ),
    [findDiscrete, nameOf, toChanges, toLoadStatus, toNodes],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    toBulkChanges,
    toChangedPicks,
    toClearedChanges,
    toGrouping,
    toGroupOpener,
    toLevelFacet,
    toLevelHandlers,
    toPartialNodes,
    toPicks,
    toPlacedNodes,
    toToggleOrder,
  };
}

// 🔏 Private Functions

/** A bulk pick's changes, where a level dropped takes its filters with it. */
function toBulkChangesUsing(
  toChanges: UseQueryCatalogResult["toChanges"],
  { filters, levels }: LevelPicks,
  next: readonly string[],
): QueryPickChanges {
  return toClearedChanges(toChanges([...levels, ...filters], next), filters);
}

/** The levels and filters after several picks are added and taken away. */
function toChangedPicks(
  picks: LevelPicks,
  changes: Readonly<QueryPickChanges>,
): LevelPicks {
  return toPicks(picks, ...toToggleOrder(changes));
}

/** Changes where a group removed takes what is picked beneath it too. */
function toClearedChanges(
  { added, removed }: Readonly<QueryPickChanges>,
  picked: readonly string[],
): QueryPickChanges {
  const cleared = new Set(removed);

  // A loop rather than a callback keeps these call stacks shallow.
  for (const entry of picked) {
    if (removed.includes(entry.split("/", 1)[0] ?? entry)) cleared.add(entry);
  }

  return { added, removed: [...cleared] };
}

/** The grouping of some levels, keeping only their filters. */
function toGrouping({ filters, levels }: LevelPicks): QueryState["grouping"] {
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

/**
 * The opener's branches, what it ticks, each unrestricted level and each
 * narrowed one's filters, and what a cap on levels or filters disables.
 */
function toGroupOpener(
  picks: LevelPicks,
  branches: readonly QueryMenuNode[],
  limits: Readonly<QueryCatalogLimits> = {},
): {
  items: QueryMenuNode[];
  limit: QueryMenuLimit | undefined;
  picked: string[];
} {
  const { filters, levels } = picks;
  const picked = [...filters];

  for (const level of levels) {
    if (!filters.some((filter) => filter.startsWith(`${level}/`))) {
      picked.push(level);
    }
  }

  return {
    items: toPartialNodes(toPlacedNodes(branches), [...levels, ...filters]),
    limit: toOpenerLimit(picks, limits),
    picked,
  };
}

/** A level's facet: its filters' names, their menu and its options. */
function toLevelFacetUsing(
  findDiscrete: UseQueryCatalogResult["findDiscrete"],
  nameOf: UseQueryCatalogResult["nameOf"],
  toChanges: UseQueryCatalogResult["toChanges"],
  toLoadStatus: UseMenuNodesResult["toLoadStatus"],
  toNodes: UseMenuNodesResult["toNodes"],
  context: LevelFacetContext,
): QueryFacetModel {
  const {
    catalog,
    failedAttributes,
    filters,
    level,
    limit,
    onChanges,
    onLoadOptions,
    options,
    standing,
  } = context;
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

  const slugs = standing?.levels ?? [level];
  const look = catalog.describeLevel?.(chosen.length > 0 ? chosen : slugs);
  const slugNames: string[] = [];

  for (const slug of slugs) slugNames.push(nameOf(catalog.attributes, slug));

  const name = slugNames.join(", ");
  const label =
    look?.name ?? (names.length === 0 ? name : `${name}: ${names.join(", ")}`);

  return {
    icon: look?.icon ?? group?.icon,
    key: level,
    label,
    menu: standing?.menu ?? {
      items: toNodes(offered, `${level}/`),
      limit,
      multiple: true,
      onValueChange: (next) => {
        onChanges(toChanges(chosen, next));
      },
      status: toLoadStatus(group, failedAttributes),
      value: chosen,
      verb: "Group",
    },
    onOpen: () => {
      for (const slug of slugs) onLoadOptions?.(slug);
    },
    options,
    title: look?.title ?? label,
  };
}

/** Collapse all and Expand all over some levels, where either can act. */
function toLevelHandlers(
  levels: readonly number[],
  handlers: Readonly<LevelCapabilities>,
): Pick<QueryFacetOptions, "onCollapseAll" | "onExpandAll"> {
  const { canCollapse, canExpand, onCollapseAll, onExpandAll } = handlers;
  const collapsible = levels.filter((level) => canCollapse?.(level) !== false);
  const opening = levels.filter((level) => canExpand?.(level) !== false);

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

/** The opener's rows, each partial when anything beneath is picked. */
function toPartialNodes(
  groups: readonly QueryMenuNode[],
  picked: readonly string[],
): QueryMenuNode[] {
  const nodes: QueryMenuNode[] = [];

  for (const node of groups) {
    const { value } = node;
    const children = node.children && toPartialNodes(node.children, picked);
    const walked = children === undefined ? node : { ...node, children };

    // An option is no group: only groups and their categories are marked.
    if (!value.startsWith(CATEGORY_PREFIX) && value.includes("/")) {
      nodes.push(walked);
      continue;
    }

    let partial = false;

    for (const entry of picked) partial ||= entry.startsWith(`${value}/`);

    for (const child of children ?? []) {
      partial ||= child.partial === true || picked.includes(child.value);
    }

    nodes.push({ ...walked, partial });
  }

  return nodes;
}

/** The levels and filters after each `group/filter` or group box pick in turn. */
function toPicks(picks: LevelPicks, ...toggled: readonly string[]): LevelPicks {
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

/** The rows with each nested group where its parent's option of the same slug was. */
function toPlacedNodes(
  nodes: readonly QueryMenuNode[],
  swaps: ReadonlyMap<string, QueryMenuNode> = new Map(),
  placed = new Set<QueryMenuNode>(),
): QueryMenuNode[] {
  const kept: QueryMenuNode[] = [];

  for (const found of nodes) {
    if (placed.has(found)) continue;

    const node = swaps.get(found.value) ?? found;
    // A nesting row's own rows, by the option each replaces.
    const within = new Map(node.nests === true ? [] : swaps);
    const pending = node.nests === true ? [...(node.children ?? [])] : [];

    // Only a moved row is skipped later: parents share their option nodes.
    if (node !== found) placed.add(node);

    for (const child of pending) {
      // Only a category's rows are walked: a folder's are nested in it.
      pending.push(...((child.defaultOpen && child.children) || []));
      within.set(
        `${node.value}/${child.value.replace(FOLDER_PREFIX, "")}`,
        child,
      );
    }

    const children =
      node.children && toPlacedNodes(node.children, within, placed);

    // A category goes once all its rows have moved.
    if (children?.length !== 0 || !found.value.startsWith(CATEGORY_PREFIX)) {
      kept.push(children === undefined ? node : { ...node, children });
    }
  }

  return kept;
}

/**
 * The order to toggle changes in: a group's box goes after its filters leave,
 * and before any arrive, which it would clear.
 */
function toToggleOrder({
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

/** The most levels and filters the opener adds. */
function toOpenerLimit(
  picks: LevelPicks,
  { groupingFilters, groupingLevels }: Readonly<QueryCatalogLimits>,
): QueryMenuLimit | undefined {
  if (groupingFilters === undefined && groupingLevels === undefined) {
    return undefined;
  }

  return {
    blocks: (added) => {
      const next = toChangedPicks(picks, { added, removed: [] });

      return (
        next.levels.length >
          Math.max(groupingLevels ?? Infinity, picks.levels.length) ||
        // A group's own box adds no filter, so only a `group/filter` is capped.
        (added.some((entry) => entry.includes("/")) &&
          next.filters.length > (groupingFilters ?? Infinity))
      );
    },
    reason: `Most this grouping takes: ${[
      ...(groupingLevels === undefined ? [] : [`levels ${groupingLevels}`]),
      ...(groupingFilters === undefined ? [] : [`filters ${groupingFilters}`]),
    ].join(", ")}.`,
  };
}
