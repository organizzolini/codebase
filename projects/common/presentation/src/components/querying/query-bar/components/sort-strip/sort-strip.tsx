import { ArrowUpDown } from "lucide-react";

import {
  toNodes,
  toReplaceMenu,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import {
  RELEVANCE_DEFAULT,
  RELEVANCE_OPTION,
  RELEVANCE_SORT,
} from "../../query-bar.constants";
import {
  findOption,
  hasScoredRule,
  listSortLevels,
  setSlice,
  toFold,
  toListOptions,
} from "../../query-bar.utilities";

import { toApplied, toPickedLevels } from "./sort-strip.utilities";

import type {
  QueryFacetModel,
  QuerySortOrder,
} from "../../../query-strip/query-strip.types";
import type {
  QueryBarStripProperties,
  QueryCatalog,
  QueryCatalogOption,
  QuerySortLevel,
  QueryState,
} from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Types

/** What the strip draws of a sort. */
interface SortingDrawn {
  /** The query's own levels, less the default while it stands. */
  chosen: readonly QuerySortLevel[];
  /** The chosen levels' fields. */
  named: readonly string[];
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
  const { chosen, named, options, slugs, standing } = toSorting(value, catalog);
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
  const context = {
    exclusiveSorts: catalog.exclusiveSorts,
    levels,
    standing,
  };
  const handlePick = (picked: readonly string[]): void => {
    const next = toPickedLevels(picked, context);

    if (next !== undefined) {
      handleLevels(next);
    }
  };

  const handleBulkPick = (picked: readonly string[]): void => {
    const own = { ...context, levels: chosen, standing: undefined };
    const next = toPickedLevels(picked, own);

    if (next !== undefined) {
      // Asked for with others, the default is written in its own order.
      handleLevels(
        next.map((level) =>
          level.field === standing?.field ? standing : level,
        ),
      );
    }
  };

  const items = toNodes(options);
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of levels.entries()) {
    const reversed: QuerySortOrder =
      level.order === "ASCENDING" ? "DESCENDING" : "ASCENDING";
    const picks = { current: level.field, picked: slugs };
    const option = findOption(options, level.field);

    facets.push({
      icon: option?.icon,
      key: level.field,
      label: option?.name ?? level.field,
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
      added={properties.facets}
      className={className}
      fold={toFold(properties, "sort")}
      model={{
        facets,
        icon,
        menu: {
          items,
          multiple: true,
          onValueChange: handlePick,
          // Without the standing default, so that a bulk pick asks for it too.
          relations: { onValueChange: handleBulkPick, value: named },
          value: slugs,
          verb: "Sort",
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

/** The levels beside a default that stands, or nothing when one replaces it. */
function toBeside(
  levels: readonly QuerySortLevel[],
  { field, order }: QuerySortLevel,
  exclusive: readonly string[] | undefined = [],
): QuerySortLevel[] | undefined {
  const beside: QuerySortLevel[] = [];

  for (const [index, level] of levels.entries()) {
    if (level.field === field && level.order === order) {
      // Written last it still stands; ahead of others it was chosen.
      if (index === levels.length - 1) continue;

      return undefined;
    }

    if (exclusive.length === 0 || exclusive.includes(level.field)) {
      return undefined;
    }

    beside.push(level);
  }

  return beside;
}

/** Splits the levels into those chosen and the default sort that still stands. */
function toSorting(value: QueryState, catalog: QueryCatalog): SortingDrawn {
  const { exclusiveSorts = [] } = catalog;
  const isScored = hasScoredRule(value);
  // Relevance orders by default while scored, and is not offered otherwise.
  const defaultSort = isScored ? RELEVANCE_DEFAULT : catalog.defaultSort;
  const levels = listSortLevels(value.sorting?.levels ?? [], isScored);
  const fields = levels.map((level) => level.field);
  const all = {
    chosen: levels,
    named: fields,
    options: toSortOptions(catalog, isScored),
    slugs: fields,
    standing: undefined,
  };

  if (defaultSort === undefined) return all;

  const { field } = defaultSort;
  // Any other level replaces relevance, which the API applies to no sort only,
  // and a default that no set holds.
  const exclusive = findExclusive(exclusiveSorts, field);
  const chosen = toBeside(levels, defaultSort, isScored ? [] : exclusive);

  if (chosen === undefined) return all;

  const slugs = chosen.map((level) => level.field);

  return {
    chosen,
    named: slugs,
    options: all.options,
    slugs: [...slugs, field],
    standing: defaultSort,
  };
}

/** What can be sorted by, relevance first and only while something is scored. */
function toSortOptions(
  { attributes, sorts = [] }: QueryCatalog,
  isScored: boolean,
): QueryCatalogOption[] {
  let relevance = RELEVANCE_OPTION;
  const others: QueryCatalogOption[] = [];

  const offered = [...sorts];

  for (const attribute of attributes) {
    if (attribute.strips.includes("sort")) offered.push(attribute);
  }

  for (const option of offered) {
    if (option.slug === RELEVANCE_SORT) relevance = option;
    else others.push(option);
  }

  return isScored ? [relevance, ...others] : others;
}
