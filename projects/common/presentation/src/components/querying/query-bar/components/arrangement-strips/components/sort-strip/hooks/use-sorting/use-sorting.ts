import {
  RELEVANCE_DEFAULT,
  RELEVANCE_SORT,
} from "../../../../../../query-bar.constants";
import type { QueryMenuLimit } from "../../../../../../../query-menu-tree/query-menu-tree.types";
import type { QuerySortLevel } from "../../../../../../query-bar.types";
import type { SortLimitContext, SortPickContext } from "../../sort-strip.types";
import type { UseSortingResult } from "./use-sorting.types";

// 🧩 Hook

/**
 * DOC:use-sorting
 */
export function useSorting(): UseSortingResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    toApplied,
    toChosenBeside,
    toPickedLevels,
    toReplaced,
    toSortLimit,
    toStandingKept,
  };
}

// 🔏 Private Functions

/** The levels less any that the one just added replaces. */
function toApplied(
  levels: readonly QuerySortLevel[],
  added: string | undefined,
  sets: readonly (readonly string[])[] = [],
): QuerySortLevel[] {
  const replaced = new Set<string>();
  const applied: QuerySortLevel[] = [];

  for (const set of sets) {
    if (set.includes(added ?? "")) {
      for (const slug of set) replaced.add(slug);
    }
  }

  replaced.delete(added ?? "");

  for (const level of levels) {
    if (!replaced.has(level.field)) applied.push(level);
  }

  return applied;
}

/** The levels chosen beside a default that stands, or none once it is replaced. */
function toChosenBeside(
  levels: readonly QuerySortLevel[],
  { field, order }: QuerySortLevel,
  sets: readonly (readonly string[])[],
): QuerySortLevel[] | undefined {
  const chosen: QuerySortLevel[] = [];
  let exclusive: readonly string[] | undefined;

  // A loop rather than a callback keeps the call stacks shallow.
  for (const set of sets) if (set.includes(field)) exclusive ??= set;

  for (const [index, level] of levels.entries()) {
    if (level.field === field && level.order === order) {
      // Written last it still stands; ahead of others it was chosen.
      if (index === levels.length - 1) continue;

      return undefined;
    }

    if (!exclusive || exclusive.includes(level.field)) return undefined;

    chosen.push(level);
  }

  return chosen;
}

/** The levels to write after the opener's picks change, if they do. */
function toPickedLevels(
  picked: readonly string[],
  { exclusiveSorts, levels, standing }: Readonly<SortPickContext>,
): QuerySortLevel[] | undefined {
  const drawn = new Set(levels.map((level) => level.field));
  const added = picked.filter((field) => !drawn.has(field));
  const removed = [...drawn].filter((field) => !picked.includes(field));

  // Unpicking only the default leaves it the default.
  if (
    added.length === 0 &&
    removed.every((field) => field === standing?.field)
  ) {
    return undefined;
  }

  // The default is written only once the reader changes it.
  let next = levels.filter(
    (level) => level !== standing && picked.includes(level.field),
  );

  // One at a time, so the last of an exclusive set is the one kept.
  for (const field of added) {
    // Relevance reads best first.
    const level =
      field === RELEVANCE_SORT
        ? RELEVANCE_DEFAULT
        : { field, order: "ASCENDING" as const };

    next = toApplied([...next, level], field, exclusiveSorts);
  }

  return next;
}

/** The levels with one sorting by another field. */
function toReplaced(
  levels: readonly QuerySortLevel[],
  { field, level }: Readonly<{ field: string; level: QuerySortLevel }>,
  sets?: readonly (readonly string[])[],
): QuerySortLevel[] {
  const replacement =
    field === RELEVANCE_SORT ? RELEVANCE_DEFAULT : { ...level, field };
  // The field leaves any level of its own.
  const next: QuerySortLevel[] = [];

  for (const entry of levels) {
    if (entry === level) next.push(replacement);
    else if (entry.field !== replacement.field) next.push(entry);
  }

  return toApplied(next, field, sets);
}

/** The most levels a sorting menu adds to those written. */
function toSortLimit(
  levels: readonly QuerySortLevel[],
  { fields, maximum, sets }: Readonly<SortLimitContext>,
): QueryMenuLimit | undefined {
  if (maximum === undefined) return undefined;

  const context = { exclusiveSorts: sets, levels, standing: undefined };

  return {
    blocks: (added) =>
      (toPickedLevels([...fields, ...added], context)?.length ?? 0) > maximum,
    reason: `Most this sorting takes: levels ${maximum}.`,
  };
}

/** The levels of a bulk pick: the default, asked for, keeps its order. */
function toStandingKept(
  levels: readonly QuerySortLevel[],
  standing: QuerySortLevel | undefined,
): QuerySortLevel[] {
  return levels.map((level) =>
    level.field === standing?.field ? standing : level,
  );
}
