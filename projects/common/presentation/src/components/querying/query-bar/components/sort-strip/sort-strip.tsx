import { ArrowUpDown } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import {
  RELEVANCE_DEFAULT,
  RELEVANCE_OPTION,
  RELEVANCE_SORT,
} from "../../query-bar.constants";
import {
  hasScoredRule,
  listOffered,
  listSortLevels,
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
  QuerySortLevel,
  QuerySortOrder,
  QueryState,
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
 * Renders the sort strip: what the results order by, most significant first, each with its order.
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
  const { chosen, options, slugs, standing } = toSorting(value, catalog);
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
    if (standing !== undefined && !picked.includes(standing.field)) return;

    const next = picked.map(
      (field) =>
        levels.find((level) => level.field === field) ??
        (field === RELEVANCE_SORT
          ? RELEVANCE_DEFAULT
          : { field, order: "ASCENDING" as const }),
    );
    const added = picked.find(
      (field) => !levels.some((l) => l.field === field),
    );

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
    const reversed: QuerySortOrder =
      level.order === "ASCENDING" ? "DESCENDING" : "ASCENDING";
    const picks = { current: level.field, picked: slugs };

    facets.push({
      key: level.field,
      label: nameOf(options, level.field),
      menu: toReplaceMenu(items, picks, (field) => {
        const replacement =
          field === RELEVANCE_SORT ? RELEVANCE_DEFAULT : { ...level, field };
        const next = levels.map((entry) =>
          entry === level ? replacement : entry,
        );

        const applied = toApplied(next, field, catalog.exclusiveSorts);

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
              entry === level ? { ...level, order: reversed } : entry,
            ),
          );
        },
        reverseTo: reversed,
      },
      order: level.order,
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
    if (!replaced.has(level.field)) applied.push(level);
  }

  return applied;
}

/** Splits the levels into those chosen and the default sort that still stands. */
function toSorting(value: QueryState, catalog: QueryCatalog): SortingDrawn {
  const { attributes, exclusiveSorts = [], sorts = [] } = catalog;
  const isScored = hasScoredRule(value);
  // Relevance orders by default while scored, and is not offered otherwise.
  const defaultSort = isScored ? RELEVANCE_DEFAULT : catalog.defaultSort;
  const levels = listSortLevels(value.sorting?.levels ?? [], isScored);
  const all = {
    chosen: levels,
    options: toSortOptions(
      [...sorts, ...listOffered(attributes, "sort")],
      isScored,
    ),
    slugs: levels.map((level) => level.field),
    standing: undefined,
  };

  if (defaultSort === undefined) return all;

  const { field, order } = defaultSort;
  // Any other level replaces relevance, which the API applies to no sort only,
  // and a default that no set holds.
  const exclusive = findExclusive(exclusiveSorts, field);
  const chosen: QuerySortLevel[] = [];
  const slugs: string[] = [];

  for (const level of levels) {
    if (level.field === field && level.order === order) continue;
    if (isScored || !exclusive || exclusive.includes(level.field)) return all;

    chosen.push(level);
    slugs.push(level.field);
  }

  return {
    chosen,
    options: all.options,
    slugs: [...slugs, field],
    standing: defaultSort,
  };
}

/** What can be sorted by, relevance first and only while something is scored. */
function toSortOptions(
  offered: readonly QueryCatalogOption[],
  isScored: boolean,
): QueryCatalogOption[] {
  let relevance = RELEVANCE_OPTION;
  const others: QueryCatalogOption[] = [];

  for (const option of offered) {
    if (option.slug === RELEVANCE_SORT) relevance = option;
    else others.push(option);
  }

  return isScored ? [relevance, ...others] : others;
}
