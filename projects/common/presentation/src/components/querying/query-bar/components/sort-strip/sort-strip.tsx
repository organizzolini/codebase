import { ArrowUpDown } from "lucide-react";

import {
  toAttributeTree,
  toReplaceMenu,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import { toListOptions } from "../../../query-strip/query-strip.utilities";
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
} from "../../query-bar.utilities";

import { toPickedLevels, toReplaced } from "./sort-strip.utilities";

import type {
  QueryFacetModel,
  QuerySortOrder,
} from "../../../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryAttributeRow,
  QueryBarFacetStripProperties,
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
  /** Every row a sort may be listed beneath, offered or not. */
  listed: readonly QueryAttributeRow[];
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
  properties: Readonly<QueryBarFacetStripProperties>,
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
  const sorting = toSorting(value, catalog);
  const { chosen, named, options, slugs, standing } = sorting;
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

  // Makes a handler rather than calling one, so the call stack stays shallow.
  const toReplaceHandler =
    (level: QuerySortLevel) =>
    (field: string): void => {
      handleLevels(
        toReplaced(levels, { field, level }, catalog.exclusiveSorts),
      );
    };

  const items = toAttributeTree(sorting.listed, "sort").nodes;
  // Every pick, so that a facet's ellipsis acts as the opener's does.
  // Without the standing default, so that a bulk pick asks for it too.
  const relations = { onValueChange: handleBulkPick, value: named };
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of levels.entries()) {
    const reversed: QuerySortOrder =
      level.order === "ASCENDING" ? "DESCENDING" : "ASCENDING";
    const option = findOption(options, level.field);

    facets.push({
      icon: option?.icon,
      key: level.field,
      label: option?.name ?? level.field,
      menu: toReplaceMenu(
        items,
        {
          bulk: properties.bulkFacets ? { relations, verb: "Sort" } : undefined,
          current: level.field,
          picked: slugs,
        },
        toReplaceHandler(level),
      ),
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
      title: option?.title,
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
      menus={properties.menus}
      model={{
        facets,
        icon,
        menu: {
          items,
          multiple: true,
          onValueChange: handlePick,
          relations,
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

/** The levels chosen beside a default that stands, or none once it is replaced. */
function toChosenBeside(
  levels: readonly QuerySortLevel[],
  { field, order }: QuerySortLevel,
  exclusive: readonly string[] | undefined,
): QuerySortLevel[] | undefined {
  const chosen: QuerySortLevel[] = [];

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

/** Splits the levels into those chosen and the default sort that still stands. */
function toSorting(value: QueryState, catalog: QueryCatalog): SortingDrawn {
  const { attributes, exclusiveSorts = [], sorts = [] } = catalog;
  const isScored = hasScoredRule(value);
  // Relevance orders by default while scored, and is not offered otherwise.
  const defaultSort = isScored ? RELEVANCE_DEFAULT : catalog.defaultSort;
  const levels = listSortLevels(value.sorting?.levels ?? [], isScored);
  const fields = levels.map((level) => level.field);
  const rows = toSortRows(sorts, attributes);
  const all = {
    chosen: levels,
    listed: toSortOptions(rows.listed, isScored),
    named: fields,
    options: toSortOptions(rows.offered, isScored),
    slugs: fields,
    standing: undefined,
  };

  if (defaultSort === undefined) return all;

  // Any other level replaces relevance, which the API applies to no sort only,
  // and a default that no set holds.
  const exclusive = isScored
    ? undefined
    : findExclusive(exclusiveSorts, defaultSort.field);
  const chosen = toChosenBeside(levels, defaultSort, exclusive);

  if (chosen === undefined) return all;

  // Only a last level is left out, so the chosen ones lead.
  const slugs = fields.slice(0, chosen.length);

  return {
    chosen,
    listed: all.listed,
    named: slugs,
    options: all.options,
    slugs: [...slugs, defaultSort.field],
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

/** The sorts, then the attributes: those offered, and all a sort may be beneath. */
function toSortRows(
  sorts: readonly QueryCatalogOption[],
  attributes: readonly QueryAttribute[],
): { listed: QueryAttributeRow[]; offered: QueryCatalogOption[] } {
  const listed: QueryAttributeRow[] = [...sorts];
  const offered = [...sorts];
  const taken = new Set<string>();

  for (const sort of sorts) taken.add(sort.slug);

  for (const attribute of attributes) {
    const isOffered = attribute.strips.includes("sort");
    // Unoffered, the default relevance stands in for the attribute.
    const isHidden = !isOffered && attribute.slug === RELEVANCE_SORT;

    if (isOffered) offered.push(attribute);

    // A sort of the same slug stands for the attribute.
    if (!isHidden && !taken.has(attribute.slug)) listed.push(attribute);
  }

  return { listed, offered };
}
