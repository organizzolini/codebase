import { LayoutDashboard } from "lucide-react";

import {
  toNodes,
  toSingle,
} from "../../../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../../../query-strip/query-strip";
import { findOption, nameOf } from "../../../../query-bar.utilities";

import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  AnyCatalogStripProperties,
  QueryBarInputStripProperties,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the layout strip: the one layout the results are drawn in.
 */
export function LayoutStrip(
  properties: Readonly<
    AnyCatalogStripProperties & Pick<QueryBarInputStripProperties, "items">
  >,
): ReactNode {
  const {
    catalog,
    className,
    icon = LayoutDashboard,
    items = [],
    onChange,
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const menu: QueryMenuModel = {
    items: toNodes(catalog.layouts),
    multiple: false,
    onValueChange: toSingle((layout) => {
      // A caller's own row is not a layout.
      if (findOption(catalog.layouts, layout) !== undefined) {
        onChange({ ...value, layout });
      }
    }),
    value: [value.layout],
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStrip
      added={properties.facets}
      className={className}
      menus={properties.menus}
      model={{
        closeOnPick: true,
        facets: [
          {
            icon: findOption(catalog.layouts, value.layout)?.icon,
            key: value.layout,
            label: nameOf(catalog.layouts, value.layout),
            menu,
          },
        ],
        icon,
        menu: { ...menu, items: [...menu.items, ...items] },
        title: "Layout",
      }}
      renderInPlace={properties.renderInPlace}
    />
  );
}
