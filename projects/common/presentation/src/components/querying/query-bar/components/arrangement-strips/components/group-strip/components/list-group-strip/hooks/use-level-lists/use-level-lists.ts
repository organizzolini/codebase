import { OPTION_TAIL } from "../../list-group-strip.constants";
import type { QueryMenuModel } from "../../../../../../../../../query-strip/query-strip.types";
import type {
  QueryCatalog,
  QueryCatalogLimits,
  QueryPickChanges,
  QueryPickLook,
} from "../../../../../../../../query-bar.types";
import type {
  LevelDraft,
  TreeContext,
  TreeLimit,
} from "../../list-group-strip.types";
import { useGrouping } from "../../../../hooks/use-grouping/use-grouping";
import { useQueryCatalog } from "../../../../../../../../hooks/use-query-catalog/use-query-catalog";
import type { UseGroupingResult } from "../../../../hooks/use-grouping/use-grouping.types";
import type { UseQueryCatalogResult } from "../../../../../../../../hooks/use-query-catalog/use-query-catalog.types";
import { useCallback } from "react";
import type { UseLevelListsResult } from "./use-level-lists.types";

// 🧩 Hook

/**
 * DOC:use-level-lists
 */
export function useLevelLists(): UseLevelListsResult {
  // 🪝 Hooks
  const { toClearedChanges, toPartialNodes, toPlacedNodes } = useGrouping();
  const { findOption, toChanges } = useQueryCatalog();

  // 🏗 Setup

  // 💪 Handlers
  const toBulkLevelChanges = useCallback(
    (ticked: readonly string[], next: readonly string[]): QueryPickChanges =>
      toBulkLevelChangesUsing(toChanges, toClearedChanges, ticked, next),
    [toChanges, toClearedChanges],
  );
  const toLevelLook = useCallback(
    (options: QueryCatalog, level: readonly string[]): QueryPickLook =>
      toLevelLookUsing(findOption, options, level),
    [findOption],
  );
  const toTreeMenu = useCallback(
    (context: Readonly<TreeContext>): QueryMenuModel =>
      toTreeMenuUsing(
        toChanges,
        toClearedChanges,
        toPartialNodes,
        toPlacedNodes,
        context,
      ),
    [toChanges, toClearedChanges, toPartialNodes, toPlacedNodes],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    toAddedLevels,
    toBulkLevelChanges,
    toLevelLimit,
    toLevelLook,
    toRemovedLevels,
    toTreeMenu,
  };
}

// 🔏 Private Functions

/**
 * The levels after ticks: each joins its group's level, preferring the one
 * picked from, which takes one held elsewhere; else adds a level.
 */
function toAddedLevels(
  levels: readonly (readonly string[])[],
  added: readonly string[],
  at?: number,
): string[][] {
  const next = levels.map((level) => [...level]);
  const here = at === undefined ? undefined : next[at];
  const draft = { after: at ?? next.length - 1, here, levels: next };

  // Groups arrive before options, which a group's box would clear.
  for (const entry of [
    ...added.filter((slug) => !slug.includes("/")),
    ...added.filter((slug) => slug.includes("/")),
  ]) {
    placeEntry(draft, entry);
  }

  return next.filter((level) => level.length > 0);
}

/** A bulk pick's changes, where a group dropped takes its options too. */
function toBulkLevelChangesUsing(
  toChanges: UseQueryCatalogResult["toChanges"],
  toClearedChanges: UseGroupingResult["toClearedChanges"],
  ticked: readonly string[],
  next: readonly string[],
): QueryPickChanges {
  // A narrowed group counts as picked, so that a bulk pick keeps its options.
  const counted = new Set(ticked);

  for (const entry of ticked) counted.add(entry.replace(OPTION_TAIL, ""));

  return toClearedChanges(toChanges([...counted], next), ticked);
}

/** The most levels and options a grouping takes, asked of additions. */
function toLevelLimit(
  levels: readonly (readonly string[])[],
  at: number | undefined,
  { groupingFilters, groupingLevels }: Readonly<QueryCatalogLimits> = {},
): TreeLimit {
  if (groupingFilters === undefined && groupingLevels === undefined) {
    return undefined;
  }

  const count = groupingLevels ?? Number.POSITIVE_INFINITY;
  const options = groupingFilters ?? Number.POSITIVE_INFINITY;

  return {
    blocks: (added) => {
      const next = toAddedLevels(levels, added, at);

      return (
        next.length > Math.max(count, levels.length) ||
        // A group's own box adds no option, so only an option is capped.
        (added.some((entry) => isOption(entry)) &&
          next.flat().filter((entry) => isOption(entry)).length >
            // A grouping already past the most may still move its options.
            Math.max(
              options,
              levels.flat().filter((entry) => isOption(entry)).length,
            ))
      );
    },
    reason: `Most this grouping takes: ${[
      ...(groupingLevels === undefined ? [] : [`levels ${groupingLevels}`]),
      ...(groupingFilters === undefined ? [] : [`filters ${groupingFilters}`]),
    ].join(", ")}.`,
  };
}

/** A level's name and icon: the catalog's, else its groups and options. */
function toLevelLookUsing(
  findOption: UseQueryCatalogResult["findOption"],
  { attributes, describeLevel }: QueryCatalog,
  level: readonly string[],
): QueryPickLook {
  const described = describeLevel?.(level);

  if (described !== undefined) {
    return described;
  }

  const parts = new Map<string, string[]>();

  for (const entry of level) {
    const group = entry.replace(OPTION_TAIL, "");
    const attribute = findOption(attributes, group);
    const name = attribute?.name ?? group;
    const names = parts.get(name) ?? [];

    parts.set(name, names);

    if (entry !== group) {
      const slug = entry.slice(group.length + 1);
      // Walked here, as the options may not have loaded.
      const offered = attributes.find((found) => found.slug === group);

      names.push(
        findOption(offered?.discrete?.options ?? [], slug)?.name ?? slug,
      );
    }
  }

  const labels = [...parts].map(([name, names]) =>
    names.length === 0 ? name : `${name}: ${names.join(", ")}`,
  );

  return {
    icon: findOption(attributes, level[0]?.replace(OPTION_TAIL, "") ?? "")
      ?.icon,
    name: labels.join(", "),
  };
}

/** The levels less what was cleared, from one level or all; empty ones go. */
function toRemovedLevels(
  levels: readonly (readonly string[])[],
  removed: readonly string[],
  at?: number,
): string[][] {
  const next: string[][] = [];

  for (const [index, level] of levels.entries()) {
    const isKept = at !== undefined && index !== at;
    const kept = level.filter((entry) => isKept || !removed.includes(entry));

    if (kept.length > 0) next.push(kept);
  }

  return next;
}

/** The whole tree, ticking what the picked level holds, else what any does. */
function toTreeMenuUsing(
  toChanges: UseQueryCatalogResult["toChanges"],
  toClearedChanges: UseGroupingResult["toClearedChanges"],
  toPartialNodes: UseGroupingResult["toPartialNodes"],
  toPlacedNodes: UseGroupingResult["toPlacedNodes"],
  context: Readonly<TreeContext>,
): QueryMenuModel {
  const { at, levels, onChanges } = context;
  const ticked = [...new Set(at === undefined ? levels.flat() : levels[at])];
  const counted = [...ticked];

  for (const entry of ticked) counted.push(entry.replace(OPTION_TAIL, ""));

  return {
    items: toPartialNodes(toPlacedNodes(context.nodes), ticked),
    limit: toLevelLimit(levels, at, context.limits),
    multiple: true,
    onExpand: context.onLoadOptions,
    onValueChange: (next) => {
      onChanges(toChanges(ticked, next), at);
    },
    relations: {
      onValueChange: (next) => {
        onChanges(
          toBulkLevelChangesUsing(toChanges, toClearedChanges, ticked, next),
          at,
        );
      },
      value: [...new Set(counted)],
    },
    value: ticked,
    verb: "Group",
  };
}

/** Whether an entry is an option, not a group. */
function isOption(entry: string): boolean {
  return entry.includes("/");
}

/** Moves an entry into the level holding its group, else into a new one. */
function placeEntry(draft: LevelDraft, entry: string): void {
  const group = entry.replace(OPTION_TAIL, "");
  const isWhole = group === entry;
  // The picked level where it holds the group, else the first or last that does.
  let target: string[] | undefined;

  for (const level of draft.levels) {
    for (const held of level) {
      const isPreferred =
        level === draft.here ||
        target === undefined ||
        (!isWhole && target !== draft.here);

      if (held.replace(OPTION_TAIL, "") === group && isPreferred)
        target = level;

      // An entry another level already holds moves to the level picked from.
      if (held === entry) target = draft.here ?? target;
    }
  }

  // An entry sits in one level, and a group's box stands for its options.
  for (const level of draft.levels) {
    for (const held of level.splice(0)) {
      const isReplaced = isWhole
        ? held.replace(OPTION_TAIL, "") === group
        : level === target && held === group;

      if (held !== entry && !isReplaced) level.push(held);
    }
  }

  if (target === undefined) {
    draft.after += 1;
    draft.levels.splice(draft.after, 0, [entry]);
  } else {
    target.push(entry);
  }
}
