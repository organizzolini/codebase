import { ArrowUpDown } from "lucide-react";

import {
  toAttributeTree,
  toReplaceMenu,
} from "../../../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../../../query-strip/query-strip";
import { toListOptions } from "../../../../../query-strip/query-strip.utilities";
import {
  RELEVANCE_DEFAULT,
  RELEVANCE_OPTION,
  RELEVANCE_SORT,
} from "../../../../query-bar.constants";
import {
  canScore,
  findOption,
  hasScoredRule,
  listSortLevels,
  setSlice,
  toFold,
} from "../../../../query-bar.utilities";

import {
  toPickedLevels,
  toReplaced,
  toSortLimit,
  toStandingKept,
} from "./sort-strip.utilities";

import type { QueryMenuLimit } from "../../../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryFacetModel,
  QuerySortOrder,
} from "../../../../../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryAttributeRow,
  QueryBarStripProperties,
  QueryCatalog,
  QueryCatalogOption,
  QuerySortLevel,
  QueryState,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Types

/** What the strip draws of a sort. */
interface SortingDrawn {
  /** The query's own levels, less the default while it stands. */
  chosen: readonly QuerySortLevel[];
  /** Whether the chosen levels are as many as the API takes. */
  isFull: boolean;
  /** What a cap on levels blocks. */
  limit: QueryMenuLimit | undefined;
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
  const sorting = toSorting(value, catalog);
  const { chosen, isFull, limit, named, options, slugs, standing } = sorting;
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
  const context = { exclusiveSorts: catalog.exclusiveSorts, levels, standing };
  const handlePick = (picked: readonly string[]): void => {
    const next = toPickedLevels(picked, context);

    if (next !== undefined) {
      handleLevels(next);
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
  // Without the standing default, so that a bulk pick asks for it too.
  const relations = {
    onValueChange: (picked: readonly string[]): void => {
      const own = { ...context, levels: chosen, standing: undefined };
      const next = toPickedLevels(picked, own);
      if (next !== undefined) handleLevels(toStandingKept(next, standing));
    },
    value: named,
  };
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of levels.entries()) {
    const option = findOption(options, level.field);
    const reversed: QuerySortOrder =
      level.order === "ASCENDING" ? "DESCENDING" : "ASCENDING";

    facets.push({
      icon: option?.icon,
      key: level.field,
      label: option?.name ?? level.field,
      menu: toReplaceMenu(
        items,
        {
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
        // Reversing the standing default writes it, a level more.
        ...((level !== standing || !isFull) && {
          onReverse: () => {
            handleLevels(
              levels.map((entry) =>
                entry === level ? { ...level, order: reversed } : entry,
              ),
            );
          },
          reverseTo: reversed,
        }),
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
          limit,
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

/** Splits the levels into those chosen and the default sort that still stands. */
function toSorting(value: QueryState, catalog: QueryCatalog): SortingDrawn {
  const { attributes, exclusiveSorts = [], sorts = [] } = catalog;
  const isScored = canScore(attributes) && hasScoredRule(value);
  // Relevance orders by default while scored, and is not offered otherwise.
  const defaultSort = isScored ? RELEVANCE_DEFAULT : catalog.defaultSort;
  const levels = listSortLevels(value.sorting?.levels ?? [], isScored);
  const fields: string[] = [];
  const rows = toSortRows(sorts, attributes);
  const maximum = catalog.limits?.sortingLevels;

  // A loop rather than a callback keeps this function's calls few.
  for (const { field } of levels) fields.push(field);

  const all = {
    chosen: levels,
    isFull: false,
    limit: toSortLimit(levels, { fields, maximum, sets: exclusiveSorts }),
    listed: toSortOptions(rows.listed, isScored),
    named: fields,
    options: toSortOptions(rows.offered, isScored),
    slugs: fields,
    standing: undefined,
  };

  if (defaultSort === undefined) return all;

  // Any other level replaces relevance, which the API applies to no sort only,
  // and a default that no set holds.
  const chosen = toChosenBeside(
    levels,
    defaultSort,
    isScored ? [] : exclusiveSorts,
  );

  if (chosen === undefined) return all;

  // Only a last level is left out, so the chosen ones lead.
  const slugs = fields.slice(0, chosen.length);

  return {
    chosen,
    isFull: chosen.length >= (maximum ?? Infinity),
    limit: toSortLimit(chosen, {
      fields: slugs,
      maximum,
      sets: exclusiveSorts,
    }),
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
