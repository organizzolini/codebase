import { SlidersHorizontal } from "lucide-react";

import {
  toNodes,
  toReplaceMenu,
} from "../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../query-strip/query-strip";
import { toListOptions } from "../../../query-strip/query-strip.utilities";
import { findOption, toFold } from "../../query-bar.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { QueryBarPickStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the display strip: how the results are presented, or nothing when the catalog offers no way.
 */
export function DisplayStrip(
  properties: Readonly<QueryBarPickStripProperties>,
): ReactNode {
  const {
    catalog,
    className,
    icon = SlidersHorizontal,
    items: added = [],
    onChange,
    onPick,
    picked = [],
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const items = toNodes(catalog.displays);

  // 💪 Handlers
  const handleChange = (display: readonly string[]): void => {
    onChange({ ...value, display });
  };
  const facets: QueryFacetModel[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, slug] of value.display.entries()) {
    const picks = { current: slug, picked: value.display };
    const option = findOption(catalog.displays, slug);

    facets.push({
      icon: option?.icon,
      key: slug,
      label: option?.name ?? slug,
      menu: toReplaceMenu(items, picks, (next) => {
        handleChange(
          value.display.map((entry) => (entry === slug ? next : entry)),
        );
      }),
      options: toListOptions(value.display, index, handleChange),
    });
  }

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
      fold={toFold(properties, "display")}
      menus={properties.menus}
      model={{
        facets,
        icon,
        menu: {
          items,
          multiple: true,
          onValueChange: handleChange,
          value: value.display,
        },
        title: "Display",
      }}
    />
  );
}
