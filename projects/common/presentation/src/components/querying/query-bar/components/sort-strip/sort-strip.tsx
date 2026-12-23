import { ArrowUpDown } from "lucide-react";

import {
  toNodes,
  toReplaceMenu,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import {
  findOption,
  setSlice,
  toFold,
  toListOptions,
} from "../../query-bar.utilities";

import {
  toApplied,
  toMovedLevels,
  toPickedLevels,
  toStanding,
} from "./sort-strip.utilities";

import type {
  QueryFacetModel,
  QuerySortOrder,
} from "../../../query-strip/query-strip.types";
import type {
  QueryBarFacetStripProperties,
  QueryCatalog,
  QuerySortLevel,
} from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Types

/** What the strip draws of a sort. */
interface SortingDrawn {
  /** The query's own levels, less the default while it stands. */
  chosen: readonly QuerySortLevel[];
  /** The chosen levels' fields. */
  /** The levels drawn: the standing default too, though never named. */
  levels: readonly QuerySortLevel[];
  named: readonly string[];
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
  const { chosen, levels, named, slugs, standing } = toSorting(
    value.sorting?.levels ?? [],
    catalog,
  );
  const options = [...(catalog.sorts ?? []), ...catalog.fields];

  // 💪 Handlers
  const handleLevels = (next: readonly QuerySortLevel[] | undefined): void => {
    if (next === undefined) return;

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
  const items = toNodes(options);
  // Without the standing default, so that a bulk pick asks for it too.
  const relations = {
    onValueChange: (picked: readonly string[]): void => {
      const own = { ...context, levels: chosen, standing: undefined };

      handleLevels(toStanding(toPickedLevels(picked, own), standing));
    },
    value: named,
  };
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of levels.entries()) {
    const reversed: QuerySortOrder =
      level.order === "ASCENDING" ? "DESCENDING" : "ASCENDING";
    const picks = { current: level.field, picked: slugs };
    const option = findOption(options, level.field);

    const replace = (field: string): void => {
      const next = toMovedLevels(levels, level, field);
      const applied = toApplied(next, field, catalog.exclusiveSorts);
      // Not through the handler, which would deepen the call stack.
      onChange(setSlice(value, "sorting", { levels: applied }));
    };

    facets.push({
      icon: option?.icon,
      key: level.field,
      label: option?.name ?? level.field,
      menu: toReplaceMenu(
        items,
        {
          ...picks,
          bulk: properties.bulkFacets ? { relations, verb: "Sort" } : undefined,
        },
        replace,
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
          onValueChange: (picked) => {
            handleLevels(toPickedLevels(picked, context));
          },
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

/** Splits the levels into those chosen and the default sort that still stands. */
function toSorting(
  levels: readonly QuerySortLevel[],
  { defaultSort, exclusiveSorts = [] }: QueryCatalog,
): SortingDrawn {
  const fields = levels.map((level) => level.field);
  const all = {
    chosen: levels,
    levels,
    named: fields,
    slugs: fields,
    standing: undefined,
  };

  if (defaultSort === undefined) return all;

  const { field, order } = defaultSort;
  // Where no set holds the default, any other level replaces it.
  const exclusive = findExclusive(exclusiveSorts, field);
  const chosen: QuerySortLevel[] = [];
  const slugs: string[] = [];

  for (const [index, level] of levels.entries()) {
    if (level.field === field && level.order === order) {
      // Written last it still stands; ahead of others it was chosen.
      if (index === levels.length - 1) continue;

      return all;
    }

    if (!exclusive || exclusive.includes(level.field)) return all;

    chosen.push(level);
    slugs.push(level.field);
  }

  return {
    chosen,
    levels: [...chosen, defaultSort],
    named: slugs,
    slugs: [...slugs, field],
    standing: defaultSort,
  };
}
