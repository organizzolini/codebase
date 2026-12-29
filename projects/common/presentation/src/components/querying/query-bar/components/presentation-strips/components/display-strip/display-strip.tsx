import { useMenuNodes } from "../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { QueryStrip } from "../../../../../query-strip/query-strip";
import { STRIP_ICONS, STRIP_MENUS } from "../../../../query-bar.constants";

import type {
  QueryBarPickStripProperties,
  QueryBarStripProperties,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the display strip: how the results are presented, ticked in its menu alone, or nothing when the catalog offers no way.
 */
export function DisplayStrip(
  properties: Readonly<
    Pick<QueryBarPickStripProperties, "items" | "onPick" | "picked"> &
      QueryBarStripProperties
  >,
): ReactNode {
  const {
    catalog,
    className,
    icon = STRIP_ICONS.display,
    items: added = [],
    onChange,
    onPick,
    picked = [],
    value,
  } = properties;

  // 🪝 Hooks
  const { toNodes } = useMenuNodes();

  // 🏗 Setup
  const items = toNodes(catalog.displays);

  // 💪 Handlers
  const handleChange = (display: readonly string[]): void => {
    onChange({ ...value, display });
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  const { after = [], before = [] } = properties.facets ?? {};

  if (
    catalog.displays.length + added.length + after.length + before.length ===
    0
  ) {
    return null;
  }

  // 🎨 Markup
  return (
    <QueryStrip
      added={properties.facets}
      caller={{ items: added, onPick, picked }}
      className={className}
      menus={{ ...STRIP_MENUS.display, ...properties.menus }}
      model={{
        facets: [],
        icon,
        menu: {
          items,
          multiple: true,
          onValueChange: handleChange,
          value: value.display,
        },
        title: "Display",
      }}
      renderInPlace={properties.renderInPlace}
    />
  );
}
