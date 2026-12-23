import { Layers } from "lucide-react";

import { toGroupNodes } from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import {
  setSlice,
  toFindGroup,
  toFold,
  toListOptions,
} from "../../query-bar.utilities";

import {
  toAddedLevels,
  toLevelFacet,
  toLevelLook,
  toRemovedLevels,
  toTreeMenu,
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
   * Levels span the tree: its menu each facet's, emptied ones going.
   */
  wholeTreeLevels?: boolean | undefined;
}

// 🧩 Component

/**
 * Renders the group strip: the levels results nest by, outermost first.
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
    wholeTreeLevels = false,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const chosen = value.grouping?.levels ?? [];
  const standing = value.grouping ? [] : (catalog.defaultGroup ?? []);
  const rules = {
    findGroup: toFindGroup(catalog.groups),
    wholeTree: wholeTreeLevels,
  };
  // The levels standing in for none draw as one, any pick replacing them.
  const isStanding = standing.length > 0;
  const drawn = isStanding ? [[...new Set(standing.flat())]] : chosen;

  // 💪 Handlers
  const handleLevels = (next: readonly (readonly string[])[]): void => {
    onChange(
      setSlice(
        value,
        "grouping",
        next.length === 0 ? undefined : { levels: next },
      ),
    );
  };
  // A menu's changes, picked from the level at an index or from the opener.
  const handleChanges = (changes: QueryPickChanges, at?: number): void => {
    if (changes.added.length > 0 || changes.removed.length > 0) {
      const from = { ...rules, at };
      const kept = toRemovedLevels(chosen, changes.removed, from);

      handleLevels(toAddedLevels(kept, changes.added, from));
    }
  };
  const tree = {
    levels: chosen,
    maximum: catalog.limits?.groupingFilters,
    nodes: toGroupNodes(catalog.groups, true, failedGroups),
    onChanges: handleChanges,
    onLoadFilters,
    rules,
  };
  const opener = toTreeMenu(tree);
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of drawn.entries()) {
    const from = isStanding ? rules : { ...rules, at: index };
    const menu = isStanding ? opener : toTreeMenu({ ...tree, rules: from });

    facets.push(
      toLevelFacet({
        failedGroups,
        handlers: properties,
        indexes: isStanding ? [...standing.keys()] : [index],
        level,
        limit: menu.limit,
        look: toLevelLook(catalog, level, rules.findGroup),
        onChanges: handleChanges,
        onLoadFilters,
        options: isStanding ? {} : toListOptions(chosen, index, handleLevels),
        rules: from,
        treeMenu: isStanding || wholeTreeLevels ? menu : undefined,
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
        menu: opener,
        title: "Group",
      }}
    />
  );
}
