import { ArrowUpDown } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import {
  listOffered,
  nameOf,
  setSlice,
  toFold,
  toListOptions,
  toNodes,
  toReplaceMenu,
} from "../../query-bar.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type {
  QueryBarStripProperties,
  QueryCatalog,
  QueryCatalogOption,
  QuerySortDirection,
  QuerySortLevel,
} from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Types

/** What the strip draws of a sort. */
interface SortingDrawn {
  /** The query's own levels, less the default while it stands. */
  chosen: readonly QuerySortLevel[];
  /** What can be sorted by: the extra sorts, then the attributes. */
  options: readonly QueryCatalogOption[];
  slugs: readonly string[];
  /** The default sort, while no chosen level replaces it. */
  standing: QuerySortLevel | undefined;
}

// 🧩 Component

/**
 * Renders the sort strip: what the results order by, most significant first, each with its direction.
 */
export function SortStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const {
    catalog,
    className,
    icon = ArrowUpDown,
    onChange,
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const { chosen, options, slugs, standing } = toSorting(
    value.sorting?.levels ?? [],
    catalog,
  );
  // The standing default is drawn while it orders the results, though never named.
  const levels = standing === undefined ? chosen : [...chosen, standing];

  // 💪 Handlers
  const handleLevels = (next: readonly QuerySortLevel[]): void => {
    onChange(
      setSlice(
        value,
        "sorting",
        next.length === 0 ? undefined : { levels: next },
      ),
    );
  };
  const handlePick = (picked: readonly string[]): void => {
    // Unpicking the default leaves it the default.
    if (standing !== undefined && !picked.includes(standing.slug)) return;

    const next = picked.map(
      (slug) =>
        levels.find((level) => level.slug === slug) ?? {
          direction: "ASCENDING" as const,
          slug,
        },
    );
    const added = picked.find((slug) => !levels.some((l) => l.slug === slug));

    // The default is written only once the reader changes it.
    handleLevels(
      toApplied(
        next.filter((level) => level !== standing),
        added,
        catalog.exclusiveSorts,
      ),
    );
  };

  const items = toNodes(options);
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of levels.entries()) {
    const direction: QuerySortDirection =
      level.direction === "ASCENDING" ? "DESCENDING" : "ASCENDING";
    const picks = { current: level.slug, picked: slugs };

    facets.push({
      direction: level.direction,
      key: level.slug,
      label: nameOf(options, level.slug),
      menu: toReplaceMenu(items, picks, (slug) => {
        const next = levels.map((entry) =>
          entry === level ? { ...level, slug } : entry,
        );

        const applied = toApplied(next, slug, catalog.exclusiveSorts);

        // Not through the handler, which would deepen the call stack.
        onChange(setSlice(value, "sorting", { levels: applied }));
      }),
      options: {
        // The default stands until replaced, so it can be neither moved nor removed.
        ...(level === standing
          ? {}
          : toListOptions(chosen, index, handleLevels)),
        onReverse: () => {
          handleLevels(
            levels.map((entry) =>
              entry === level ? { ...level, direction } : entry,
            ),
          );
        },
        reverseTo: direction,
      },
    });
  }

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStrip
      className={className}
      fold={toFold(properties, "sort")}
      model={{
        facets,
        icon,
        menu: {
          items,
          multiple: true,
          onValueChange: handlePick,
          value: slugs,
        },
        title: "Sort",
      }}
    />
  );
}

// 🔏 Private Functions

/** The set of exclusive sorts that holds a sort. */
function findExclusive(
  sets: readonly (readonly string[])[],
  slug: string,
): readonly string[] | undefined {
  // A loop rather than a callback keeps the call stacks shallow.
  for (const set of sets) if (set.includes(slug)) return set;

  return undefined;
}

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
    if (!replaced.has(level.slug)) applied.push(level);
  }

  return applied;
}

/** Splits the levels into those chosen and the default sort that still stands. */
function toSorting(
  levels: readonly QuerySortLevel[],
  { attributes, defaultSort, exclusiveSorts = [], sorts = [] }: QueryCatalog,
): SortingDrawn {
  const options = [...sorts, ...listOffered(attributes, "sort")];
  const all = {
    chosen: levels,
    options,
    slugs: levels.map((level) => level.slug),
    standing: undefined,
  };

  if (defaultSort === undefined) return all;

  const { direction, slug } = defaultSort;
  // Where no set holds the default, any other level replaces it.
  const exclusive = findExclusive(exclusiveSorts, slug);
  const chosen: QuerySortLevel[] = [];
  const slugs: string[] = [];

  for (const level of levels) {
    if (level.slug === slug && level.direction === direction) continue;
    if (!exclusive || exclusive.includes(level.slug)) return all;

    chosen.push(level);
    slugs.push(level.slug);
  }

  return {
    chosen,
    options,
    slugs: [...slugs, slug],
    standing: defaultSort,
  };
}
