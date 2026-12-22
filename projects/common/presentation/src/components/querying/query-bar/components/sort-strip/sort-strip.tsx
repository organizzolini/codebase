import { ArrowUpDown } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import {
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
  QuerySortDirection,
  QuerySortLevel,
} from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the sort strip: what the results order by, most significant first, each with its direction.
 */
export function SortStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const { catalog, className, onChange, value } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const levels = value.sorting?.levels ?? [];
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
  const handlePick = (slugs: readonly string[]): void => {
    handleLevels(
      slugs.map(
        (slug) =>
          levels.find((level) => level.slug === slug) ?? {
            direction: "ASCENDING",
            slug,
          },
      ),
    );
  };

  const items = toNodes(options);
  const slugs = levels.map((level) => level.slug);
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
        // Replacing never empties the list, so no need of `handleLevels`.
        onChange(
          setSlice(value, "sorting", {
            levels: levels.map((entry) =>
              entry === level ? { ...level, slug } : entry,
            ),
          }),
        );
      }),
      options: {
        ...toListOptions(levels, index, handleLevels),
        onReverse: () => {
          onChange(
            setSlice(value, "sorting", {
              levels: levels.map((entry) =>
                entry === level ? { ...level, direction } : entry,
              ),
            }),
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
        icon: ArrowUpDown,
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
