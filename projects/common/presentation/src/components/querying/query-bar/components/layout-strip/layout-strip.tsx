import { LayoutDashboard } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import {
  findOption,
  nameOf,
  toNodes,
  toSingle,
} from "../../query-bar.utilities";

import type { QueryMenuModel } from "../../../query-strip/query-strip.types";
import type { QueryBarStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the layout strip: the one layout the results are drawn in.
 */
export function LayoutStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const {
    catalog,
    className,
    icon = LayoutDashboard,
    onChange,
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const menu: QueryMenuModel = {
    items: toNodes(catalog.layouts),
    multiple: false,
    onValueChange: toSingle((layout) => {
      onChange({ ...value, layout });
    }),
    value: [value.layout],
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStrip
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
        menu,
        title: "Layout",
      }}
    />
  );
}
