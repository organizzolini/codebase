import { LayoutDashboard } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { findOption, nameOf, toSingle } from "../../query-bar.utilities";
import { toNodes } from "../group-strip/components/query-nodes/query-nodes.utilities";

import type { QueryMenuModel } from "../../../query-strip/query-strip.types";
import type { QueryBarInputStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the layout strip: the one layout the results are drawn in.
 */
export function LayoutStrip(
  properties: Readonly<QueryBarInputStripProperties>,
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
    />
  );
}
