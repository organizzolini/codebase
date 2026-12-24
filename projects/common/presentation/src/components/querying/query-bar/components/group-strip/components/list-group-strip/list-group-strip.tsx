import { Layers } from "lucide-react";

import { QueryStrip } from "../../../../../query-strip/query-strip";
import { setSlice, toFold } from "../../../../query-bar.utilities";

import {
  toAddedLevels,
  toListedFacets,
  toRemovedLevels,
  toTreeMenu,
  toTreeNodes,
} from "./list-group-strip.utilities";

import type {
  QueryBarStripProperties,
  QueryPickChanges,
} from "../../../../query-bar.types";
import type { LevelCapabilities } from "../../group-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's properties, what loads options, and what opens headings. */
export interface ListGroupStripProperties
  extends LevelCapabilities, QueryBarStripProperties {
  /**
   * Attributes whose options failed to load.
   */
  failedAttributes?: readonly string[] | undefined;
  /** The opener's tooltip. */
  hint?: string | undefined;
  /**
   * Called with an attribute's slug as a menu opens needing its options.
   */
  onLoadOptions?: ((attribute: string) => void) | undefined;
}

// 🧩 Component

/**
 * Renders the group strip over levels that list what each holds, every level's menu the whole tree.
 */
export function ListGroupStrip(
  properties: Readonly<ListGroupStripProperties>,
): ReactNode {
  const {
    catalog,
    className,
    failedAttributes = [],
    hint,
    icon = Layers,
    onChange,
    onLoadOptions,
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const chosen = value.grouping?.lists ?? [];
  const standing = value.grouping ? [] : (catalog.defaultGroup ?? []);
  const nodes = toTreeNodes(catalog.attributes, failedAttributes);

  // 💪 Handlers
  const handleLevels = (lists: readonly (readonly string[])[]): void => {
    onChange(
      setSlice(value, "grouping", lists.length === 0 ? undefined : { lists }),
    );
  };
  // A menu's changes, picked from the level at an index or from the opener.
  const handleChanges = (changes: QueryPickChanges, at?: number): void => {
    if (changes.added.length > 0 || changes.removed.length > 0) {
      const kept = toRemovedLevels(chosen, changes.removed, at);

      handleLevels(toAddedLevels(kept, changes.added, at));
    }
  };
  const tree = {
    levels: chosen,
    limits: catalog.limits,
    nodes,
    onChanges: handleChanges,
    onLoadOptions,
  };
  const opener = toTreeMenu(tree);
  const facets = toListedFacets(catalog, tree, {
    ...properties,
    onLevels: handleLevels,
    standing,
  });

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStrip
      added={properties.facets}
      className={className}
      fold={toFold(properties, "group")}
      menus={properties.menus}
      model={{ facets, hint, icon, menu: opener, title: "Group" }}
    />
  );
}
