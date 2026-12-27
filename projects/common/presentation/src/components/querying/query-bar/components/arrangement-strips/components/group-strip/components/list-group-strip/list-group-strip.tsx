import { Layers } from "lucide-react";

import { QueryStrip } from "../../../../../../../query-strip/query-strip";

import type { QueryFacetModel } from "../../../../../../../query-strip/query-strip.types";
import type {
  QueryAttributeRow,
  QueryBarStripProperties,
  QueryPickChanges,
} from "../../../../../../query-bar.types";
import type { LevelCapabilities } from "../../group-strip.types";
import type { ReactNode } from "react";
import { useQueryCatalog } from "../../../../../../hooks/use-query-catalog/use-query-catalog";
import { useLevelLists } from "./hooks/use-level-lists/use-level-lists";
import { useMenuNodes } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { useGrouping } from "../../hooks/use-grouping/use-grouping";
import { useListOptions } from "../../../../../../../query-strip/hooks/use-list-options/use-list-options";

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
  const { setSlice, toFold } = useQueryCatalog();
  const { toAddedLevels, toLevelLook, toRemovedLevels, toTreeMenu } =
    useLevelLists();
  const { toAttributeTree, toGroupRows } = useMenuNodes();
  const { toLevelHandlers } = useGrouping();
  const { toListOptions } = useListOptions();

  // 🏗 Setup
  const chosen = value.grouping?.lists ?? [];
  const standing = value.grouping ? [] : (catalog.defaultGroup ?? []);
  // The levels standing in for none draw as one, any pick replacing them.
  const isStanding = standing.length > 0;
  const drawn = isStanding ? [[...new Set(standing.flat())]] : chosen;
  const { nodes } = toAttributeTree<QueryAttributeRow>(
    toGroupRows(catalog.attributes, true, failedAttributes),
    "group",
  );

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
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of drawn.entries()) {
    const look = toLevelLook(catalog, level);
    const indexes = isStanding ? [...standing.keys()] : [index];

    facets.push({
      icon: look.icon,
      // Levels may share a group: the strip keeps each by its place.
      key: level[0]?.split("/", 1)[0] ?? "",
      label: look.name,
      menu: isStanding ? opener : toTreeMenu({ ...tree, at: index }),
      onOpen: () => {
        for (const entry of level) {
          onLoadOptions?.(entry.split("/", 1)[0] ?? entry);
        }
      },
      options: {
        ...(isStanding ? {} : toListOptions(chosen, index, handleLevels)),
        ...toLevelHandlers(indexes, properties),
      },
      title: look.title ?? look.name,
    });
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
      model={{ facets, hint, icon, menu: opener, title: "Group" }}
    />
  );
}
