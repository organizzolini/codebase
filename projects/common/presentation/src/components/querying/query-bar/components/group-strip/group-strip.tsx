import { Layers } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import {
  listOffered,
  setSlice,
  toFold,
  toGroupNodes,
  toListOptions,
  toToggled,
} from "../../query-bar.utilities";

import {
  toGrouping,
  toLevelFacet,
  toPartialNodes,
  toPicks,
} from "./group-strip.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { QueryBarStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's properties, what loads options, and what opens headings. */
export interface GroupStripProperties extends QueryBarStripProperties {
  /**
   * Attributes whose options failed to load.
   */
  failedAttributes?: readonly string[] | undefined;
  /**
   * Given a level, counted from 0, the outermost.
   */
  onCollapseAll?: ((level: number) => void) | undefined;
  onExpandAll?: ((level: number) => void) | undefined;
  /**
   * Called with an attribute's slug as a menu opens needing its options.
   */
  onLoadOptions?: ((attribute: string) => void) | undefined;
}

// 🧩 Component

/**
 * Renders the group strip: the groups the results nest by, outermost first, each with all its headings or chosen ones.
 */
export function GroupStrip(
  properties: Readonly<GroupStripProperties>,
): ReactNode {
  const {
    catalog,
    className,
    failedAttributes = [],
    icon = Layers,
    onChange,
    onCollapseAll,
    onExpandAll,
    onLoadOptions,
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const levels = value.grouping?.levels ?? [];
  const filters = value.grouping?.filters ?? [];
  // The opener ticks each unrestricted level, and each narrowed level's filters.
  const picked: string[] = [...filters];

  for (const level of levels) {
    if (!filters.some((filter) => filter.startsWith(`${level}/`))) {
      picked.push(level);
    }
  }

  const maximum = catalog.limits?.groupingFilters;
  // A group's own box adds no filter, so only a `group/filter` is capped.
  const limit =
    maximum === undefined
      ? undefined
      : {
          blocks: (next: string): boolean =>
            next.includes("/") && filters.length >= maximum,
          reason: `Filter limit reached for this grouping: ${maximum}.`,
        };

  // 💪 Handlers
  const handleLevels = (next: readonly string[]): void => {
    onChange(
      setSlice(value, "grouping", toGrouping({ filters, levels: next })),
    );
  };
  const handleToggle = (toggled: string | undefined): void => {
    if (toggled !== undefined) {
      const picks = toPicks({ filters, levels }, toggled);

      onChange(setSlice(value, "grouping", toGrouping(picks)));
    }
  };
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of levels.entries()) {
    const options = {
      ...toListOptions(levels, index, handleLevels),
      onCollapseAll:
        onCollapseAll &&
        (() => {
          onCollapseAll(index);
        }),
      onExpandAll:
        onExpandAll &&
        (() => {
          onExpandAll(index);
        }),
    };

    facets.push(
      toLevelFacet({
        catalog,
        failedAttributes,
        filters,
        level,
        limit,
        onLoadOptions,
        onToggle: handleToggle,
        options,
      }),
    );
  }

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStrip
      className={className}
      fold={toFold(properties, "group")}
      model={{
        facets,
        icon,
        menu: {
          items: toPartialNodes(
            toGroupNodes(
              listOffered(catalog.attributes, "group"),
              true,
              failedAttributes,
            ),
            filters,
          ),
          limit,
          multiple: true,
          onExpand: onLoadOptions,
          onValueChange: (next) => {
            handleToggle(toToggled(picked, next));
          },
          value: picked,
        },
        title: "Group",
      }}
    />
  );
}
