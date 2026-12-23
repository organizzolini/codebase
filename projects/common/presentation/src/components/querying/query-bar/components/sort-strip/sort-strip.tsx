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

import { toApplied, toPickedLevels } from "./sort-strip.utilities";

import type {
  QueryFacetModel,
  QuerySortOrder,
} from "../../../query-strip/query-strip.types";
import type {
  QueryBarStripProperties,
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
  const { chosen, named, slugs, standing } = toSorting(
    value.sorting?.levels ?? [],
    catalog,
  );
  // The standing default is drawn while it orders the results, though never named.
  const levels = standing === undefined ? chosen : [...chosen, standing];
  const options = [...(catalog.sorts ?? []), ...catalog.fields];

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
        const next = levels.map((entry) =>
          entry === level ? { ...level, field } : entry,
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

/** Splits the levels into those chosen and the default sort that still stands. */
function toSorting(
  levels: readonly QuerySortLevel[],
  { defaultSort, exclusiveSorts = [] }: QueryCatalog,
): SortingDrawn {
  const fields = levels.map((level) => level.field);
  const all = {
    chosen: levels,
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
    named: slugs,
    slugs: [...slugs, field],
    standing: defaultSort,
  };
}
