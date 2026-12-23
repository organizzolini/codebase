import { Layers } from "lucide-react";

import { toGroupNodes } from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import {
  listOffered,
  setSlice,
  toChanges,
  toFold,
  toListOptions,
} from "../../query-bar.utilities";

import {
  toBulkChanges,
  toGrouping,
  toGroupingLimit,
  toLevelFacet,
  toPartialNodes,
  toPicks,
  toToggleOrder,
} from "./group-strip.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type {
  QueryBarStripProperties,
  QueryPickChanges,
} from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's properties, what loads options, and what opens headings. */
export interface GroupStripProperties extends QueryBarStripProperties {
  /**
   * Attributes whose options failed to load.
   */
  failedAttributes?: readonly string[] | undefined;
  /** The opener's tooltip. */
  hint?: string | undefined;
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
    hint,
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
  const unrestricted = new Set(levels);

  for (const filter of filters) {
    unrestricted.delete(filter.slice(0, filter.indexOf("/")));
  }

  const picked = [...filters, ...unrestricted];

  const maximum = catalog.limits?.groupingFilters;
  const limit = toGroupingLimit({ filters, levels }, maximum);

  // 💪 Handlers
  const handleLevels = (next: readonly string[]): void => {
    onChange(
      setSlice(value, "grouping", toGrouping({ filters, levels: next })),
    );
  };
  const handleChanges = (changes: QueryPickChanges): void => {
    if (changes.added.length > 0 || changes.removed.length > 0) {
      const picks = toPicks({ filters, levels }, ...toToggleOrder(changes));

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
        onChanges: handleChanges,
        onLoadOptions,
        options,
      }),
    );
  }

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStrip
      added={properties.facets}
      className={className}
      fold={toFold(properties, "group")}
      model={{
        facets,
        hint,
        icon,
        menu: {
          items: toPartialNodes(
            toGroupNodes(
              listOffered(catalog.attributes, "group"),
              true,
              failedAttributes,
            ),
            [...levels, ...filters],
          ),
          limit,
          multiple: true,
          onExpand: onLoadOptions,
          onValueChange: (next) => {
            handleChanges(toChanges(picked, next));
          },
          // Bulk picks count a narrowed level as picked, so keep its filters.
          relations: {
            onValueChange: (next) => {
              handleChanges(toBulkChanges({ filters, levels }, next));
            },
            value: [...levels, ...filters],
          },
          value: picked,
          verb: "Group",
        },
        title: "Group",
      }}
    />
  );
}
