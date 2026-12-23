import { SlidersHorizontal } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import {
  findOption,
  nameOf,
  toFold,
  toListOptions,
  toNodes,
  toReplaceMenu,
} from "../../query-bar.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { QueryBarStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the display strip: how the results are presented, or nothing when the catalog offers no way.
 */
export function DisplayStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const {
    catalog,
    className,
    icon = SlidersHorizontal,
    onChange,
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

    facets.push({
      icon: findOption(catalog.displays, slug)?.icon,
      key: slug,
      label: nameOf(catalog.displays, slug),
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
  if (catalog.displays.length === 0) {
    return null;
  }

  // 🎨 Markup
  return (
    <QueryStrip
      className={className}
      fold={toFold(properties, "display")}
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
