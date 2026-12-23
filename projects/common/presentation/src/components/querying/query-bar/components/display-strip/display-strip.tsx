import { SlidersHorizontal } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { toListOptions } from "../../../query-strip/query-strip.utilities";
import { findOption, nameOf, toFold } from "../../query-bar.utilities";
import {
  toNodes,
  toReplaceMenu,
} from "../group-strip/components/query-nodes/query-nodes.utilities";

import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { QueryBarInputStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the display strip: how the results are presented, or nothing when the catalog offers no way.
 */
export function DisplayStrip(
  properties: Readonly<QueryBarInputStripProperties>,
): ReactNode {
  const {
    catalog,
    className,
    icon = SlidersHorizontal,
    items: added = [],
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
  const handleMenuChange = (next: readonly string[]): void => {
    // A caller's own row is not a display.
    if (
      next.every(
        (slug) =>
          value.display.includes(slug) ||
          findOption(catalog.displays, slug) !== undefined,
      )
    ) {
      handleChange(next);
    }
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
      className={className}
      fold={toFold(properties, "display")}
      model={{
        facets,
        icon,
        menu: {
          items: [...items, ...added],
          multiple: true,
          onValueChange: handleMenuChange,
          value: value.display,
        },
        title: "Display",
      }}
    />
  );
}
