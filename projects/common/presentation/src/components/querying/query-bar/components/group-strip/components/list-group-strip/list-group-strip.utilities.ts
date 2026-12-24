import { findOption, toChanges } from "../../../../query-bar.utilities";
import { toPartialNodes } from "../../group-strip.utilities";

import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  QueryCatalog,
  QueryCatalogLimits,
  QueryPickChanges,
  QueryPickLook,
} from "../../../../query-bar.types";
import type {
  LevelDraft,
  TreeContext,
  TreeLimit,
} from "./list-group-strip.types";

// 🌎 Public Functions

/** The attribute an entry is, or is an option of. */
export function groupOf(entry: string): string {
  return entry.split("/", 1)[0] ?? entry;
}

/**
 * The levels after ticks: each joins its group's level, preferring the one
 * picked from, else adds a level; a group's box replaces its options.
 */
export function toAddedLevels(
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
export function toBulkChanges(
  ticked: readonly string[],
  next: readonly string[],
): QueryPickChanges {
  // A narrowed group counts as picked, so that a bulk pick keeps its options.
  const counted = new Set([
    ...ticked,
    ...ticked.map((entry) => groupOf(entry)),
  ]);
  const { added, removed } = toChanges([...counted], next);
  const cleared = ticked.filter((entry) => removed.includes(groupOf(entry)));

  return { added, removed: [...new Set([...removed, ...cleared])] };
}

/** The most levels and options a grouping takes, asked of additions. */
export function toLevelLimit(
  levels: readonly (readonly string[])[],
  at: number | undefined,
  { groupingFilters, groupingLevels }: Readonly<QueryCatalogLimits> = {},
): TreeLimit {
  if (groupingFilters === undefined && groupingLevels === undefined) {
    return undefined;
  }

  const count = groupingLevels ?? Number.POSITIVE_INFINITY;
  const options = groupingFilters ?? Number.POSITIVE_INFINITY;
  // A group's own box adds no option, so only an option is capped.
  const isOption = (entry: string): boolean => entry.includes("/");

  return {
    blocks: (added) => {
      const next = toAddedLevels(levels, added, at);

      return (
        next.length > Math.max(count, levels.length) ||
        (added.some((entry) => isOption(entry)) &&
          next.flat().filter((entry) => isOption(entry)).length > options)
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

/** A level's name and icon: the catalog's, else its groups and options. */
export function toLevelLook(
  { attributes, describeLevel }: QueryCatalog,
  level: readonly string[],
): QueryPickLook {
  const described = describeLevel?.(level);

  if (described !== undefined) {
    return described;
  }

  const parts = new Map<string, string[]>();

  for (const entry of level) {
    const group = groupOf(entry);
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

  const labels: string[] = [];

  for (const [name, names] of parts) {
    labels.push(names.length === 0 ? name : `${name}: ${names.join(", ")}`);
  }

  return {
    icon: findOption(attributes, groupOf(level[0] ?? ""))?.icon,
    name: labels.join(", "),
  };
}

/** The levels less what was cleared, from one level or all; empty ones go. */
export function toRemovedLevels(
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
export function toTreeMenu(context: Readonly<TreeContext>): QueryMenuModel {
  const { at, levels, onChanges } = context;
  const ticked = [...new Set(at === undefined ? levels.flat() : levels[at])];
  const counted = [...ticked, ...ticked.map((entry) => groupOf(entry))];

  return {
    items: toPartialNodes(context.nodes, ticked),
    limit: toLevelLimit(levels, at, context.limits),
    multiple: true,
    onExpand: context.onLoadOptions,
    onValueChange: (next) => {
      onChanges(toChanges(ticked, next), at);
    },
    relations: {
      onValueChange: (next) => {
        onChanges(toBulkChanges(ticked, next), at);
      },
      value: [...new Set(counted)],
    },
    value: ticked,
    verb: "Group",
  };
}

// 🔏 Private Functions

/** Moves an entry into the level holding its group, else into a new one. */
function placeEntry(draft: LevelDraft, entry: string): void {
  const group = groupOf(entry);
  const isWhole = group === entry;
  // The picked level where it holds the group, else the first or last that does.
  let target: string[] | undefined;

  for (const level of draft.levels) {
    for (const held of level) {
      const isPreferred =
        level === draft.here ||
        target === undefined ||
        (!isWhole && target !== draft.here);

      if (groupOf(held) === group && isPreferred) target = level;
    }
  }

  // An entry sits in one level, and a group's box stands for its options.
  for (const level of draft.levels) {
    for (const held of level.splice(0)) {
      const isReplaced = isWhole
        ? groupOf(held) === group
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
