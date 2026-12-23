import { Layers } from "lucide-react";

import { toGroupNodes } from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import {
  setSlice,
  toChanges,
  toFold,
  toListOptions,
} from "../../query-bar.utilities";

import {
  toBulkChanges,
  toChangedPicks,
  toGrouping,
  toLevelFacet,
  toPartialNodes,
  toPicks,
  toSwitchNodes,
  toToggleOrder,
} from "./group-strip.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type {
  QueryBarStripProperties,
  QueryPickChanges,
} from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's properties, what loads filters, and what opens headings. */
export interface GroupStripProperties extends QueryBarStripProperties {
  /**
   * Whether a level can collapse; every one can when absent.
   */
  canCollapse?: ((level: number) => boolean) | undefined;
  canExpand?: ((level: number) => boolean) | undefined;
  /**
   * Groups whose filters failed to load.
   */
  failedGroups?: readonly string[] | undefined;
  /** The opener's tooltip. */
  hint?: string | undefined;
  /**
   * Given a level, counted from 0, the outermost.
   */
  onCollapseAll?: ((level: number) => void) | undefined;
  onExpandAll?: ((level: number) => void) | undefined;
  /**
   * Called with a group's slug as a menu opens needing its filters.
   */
  onLoadFilters?: ((group: string) => void) | undefined;
  /**
   * Lets a level's facet switch it to another group, in place.
   */
  switchLevels?: boolean | undefined;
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
    failedGroups = [],
    hint,
    icon = Layers,
    onChange,
    onLoadFilters,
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
          blocks: (added: readonly string[]): boolean =>
            added.some((entry) => entry.includes("/")) &&
            toChangedPicks({ filters, levels }, { added, removed: [] }).filters
              .length > maximum,
          reason: `Filter limit reached for this grouping: ${maximum}.`,
        };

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
    facets.push(
      toLevelFacet({
        catalog,
        failedGroups,
        filters,
        handlers: properties,
        level,
        levels,
        limit,
        onChanges: handleChanges,
        onLevels: handleLevels,
        onLoadFilters,
        options: toListOptions(levels, index, handleLevels),
        others: toSwitchNodes(
          properties.switchLevels === true ? catalog.groups : [],
          levels,
        ),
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
      menus={properties.menus}
      model={{
        facets,
        hint,
        icon,
        menu: {
          items: toPartialNodes(
            toGroupNodes(catalog.groups, true, failedGroups),
            [...levels, ...filters],
          ),
          limit,
          multiple: true,
          onExpand: onLoadFilters,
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
