import { RELEVANCE_DEFAULT, RELEVANCE_SORT } from "../../query-bar.constants";

import type { QuerySortLevel } from "../../query-bar.types";
import type { SortPickContext } from "./sort-strip.types";

// 🌎 Public Functions

/** The levels less any that the one just added replaces. */
export function toApplied(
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

/** The same after a bulk pick, which asks for the standing default too. */
export function toBulkLevels(
  picked: readonly string[],
  { standing, ...context }: Readonly<SortPickContext>,
): QuerySortLevel[] | undefined {
  const own = { ...context, standing: undefined };

  // Asked for with others, the default is written in its own order.
  return toPickedLevels(picked, own)?.map((level) =>
    level.field === standing?.field ? standing : level,
  );
}

/** The levels to write after the opener's picks change, if they do. */
export function toPickedLevels(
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
export function toReplaced(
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

// 🔏 Private Functions
