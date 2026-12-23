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

/** The levels after several are taken together, keeping a standing default. */
export function toBulkLevels(
  picked: readonly string[],
  { exclusiveSorts, levels, standing }: Readonly<SortPickContext>,
): QuerySortLevel[] | undefined {
  const chosen = levels.filter((level) => level !== standing);
  const next = toPickedLevels(picked, {
    exclusiveSorts,
    levels: chosen,
    standing: undefined,
  });

  // Asked for with others, the default is written in its own order.
  return next?.map((level) =>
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
    const level = { field, order: "ASCENDING" as const };

    next = toApplied([...next, level], field, exclusiveSorts);
  }

  return next;
}

// 🔏 Private Functions
