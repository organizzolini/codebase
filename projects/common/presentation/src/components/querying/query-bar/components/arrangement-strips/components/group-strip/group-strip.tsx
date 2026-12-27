import { Layers } from "lucide-react";

import { QueryStrip } from "../../../../../query-strip/query-strip";

import {
  ListGroupStrip,
  type ListGroupStripProperties,
} from "./components/list-group-strip/list-group-strip";

import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../query-strip/query-strip.types";
import type {
  QueryAttributeRow,
  QueryPickChanges,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";
import { useQueryCatalog } from "../../../../hooks/use-query-catalog/use-query-catalog";
import { useMenuNodes } from "../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { useGrouping } from "./hooks/use-grouping/use-grouping";
import { useListOptions } from "../../../../../query-strip/hooks/use-list-options/use-list-options";

// 🔖 Type

/** The list strip's properties, and whether the levels are listed. */
export interface GroupStripProperties extends ListGroupStripProperties {
  /**
   * Edits `grouping.lists`: levels list what they hold, from the whole tree.
   */
  listedLevels?: boolean | undefined;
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
    onLoadOptions,
    value,
  } = properties;

  // 🪝 Hooks
  const { setSlice, toChanges, toFold } = useQueryCatalog();
  const { toAttributeTree, toGroupRows } = useMenuNodes();
  const {
    toBulkChanges,
    toGrouping,
    toGroupOpener,
    toLevelFacet,
    toLevelHandlers,
    toPicks,
    toToggleOrder,
  } = useGrouping();
  const { toListOptions } = useListOptions();

  // 🏗 Setup
  const levels = value.grouping?.levels ?? [];
  const filters = value.grouping?.filters ?? [];
  const defaults = value.grouping ? [] : (catalog.defaultGroup ?? []);
  // The levels standing in for none draw as one, any pick replacing them.
  const standing = [...new Set(defaults.flat())];
  const { items, limit, picked } = toGroupOpener(
    { filters, levels },
    toAttributeTree<QueryAttributeRow>(
      toGroupRows(catalog.attributes, true, failedAttributes),
      "group",
    ).nodes,
    catalog.limits,
  );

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
  const menu: QueryMenuModel = {
    items,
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
  };
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, level] of (standing.length > 0
    ? standing.slice(0, 1)
    : levels
  ).entries()) {
    const options =
      standing.length > 0
        ? toLevelHandlers([...defaults.keys()], properties)
        : {
            ...toListOptions(levels, index, handleLevels),
            ...toLevelHandlers([index], properties),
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
        standing: standing.length > 0 ? { levels: standing, menu } : undefined,
      }),
    );
  }

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (properties.listedLevels === true) {
    return <ListGroupStrip {...properties} />;
  }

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
        menu,
        title: "Group",
      }}
    />
  );
}
