import { useQueryCatalog } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useMenuNodes } from "../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { QueryStrip } from "../../../../../query-strip/query-strip";
import { STRIP_ICONS, STRIP_MENUS } from "../../../../query-bar.constants";

import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  QueryBarInputStripProperties,
  QueryBarStripProperties,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the layout strip: the one layout the results are drawn in.
 */
export function LayoutStrip(
  properties: Readonly<
    Pick<QueryBarInputStripProperties, "items"> & QueryBarStripProperties
  >,
): ReactNode {
  const {
    catalog,
    className,
    icon = STRIP_ICONS.layout,
    items = [],
    onChange,
    value,
  } = properties;

  // 🪝 Hooks
  const { findOption, nameOf } = useQueryCatalog();
  const { toNodes, toSingle } = useMenuNodes();

  // 🏗 Setup
  const menu: QueryMenuModel = {
    columns: catalog.layouts.some(({ children }) => children !== undefined),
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
      menus={{ ...STRIP_MENUS.layout, ...properties.menus }}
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
