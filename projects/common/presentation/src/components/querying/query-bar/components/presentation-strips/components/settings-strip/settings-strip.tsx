import { Monitor } from "lucide-react";

import { useMenuNodes } from "../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { QueryStrip } from "../../../../../query-strip/query-strip";
import { STRIP_ICONS, STRIP_MENUS } from "../../../../query-bar.constants";

import type { QueryMenuNode } from "../../../../../query-menu-tree/query-menu-tree.types";
import type {
  QueryBarPickStripProperties,
  QueryBarStripProperties,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the settings strip: how the results are presented, ticked in its menu alone, or nothing when the catalog offers no way.
 */
export function SettingsStrip(
  properties: Readonly<
    Pick<
      QueryBarPickStripProperties,
      "isOpen" | "items" | "onClose" | "onPick" | "picked"
    > &
      QueryBarStripProperties
  >,
): ReactNode {
  const {
    catalog,
    className,
    icon = STRIP_ICONS.settings,
    items: added = [],
    onChange,
    onPick,
    picked = [],
    value,
  } = properties;

  // 🪝 Hooks
  const { toNodes } = useMenuNodes();

  // 🏗 Setup
  const items = toDisplayRows(toNodes(catalog.displays), added);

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
      isOpen={properties.isOpen}
      menus={{ ...STRIP_MENUS.settings, ...properties.menus }}
      model={{
        facets: [],
        icon,
        menu: {
          columns: [...items, ...added].some(
            ({ children }) => children !== undefined,
          ),
          items,
          multiple: true,
          onValueChange: handleChange,
          value: value.display,
        },
        title: "Settings",
      }}
      onClose={properties.onClose}
      renderInPlace={properties.renderInPlace}
    />
  );
}

// 🔏 Private Functions

/** The displays as rows, or in a section of their own beside a page's rows. */
function toDisplayRows(
  displays: readonly QueryMenuNode[],
  added: readonly QueryMenuNode[],
): readonly QueryMenuNode[] {
  if (displays.length === 0 || added.length === 0) return displays;

  return [
    {
      children: displays,
      icon: <Monitor aria-hidden="true" />,
      label: "Display",
      note: "How the results are drawn.",
      value: "section:display",
    },
  ];
}
