import { Eye } from "lucide-react";

import { findRequired } from "../../../../../query-link/query-link.utilities";
import {
  toNodes,
  toSingle,
} from "../../../../../query-menu-nodes/query-menu-nodes.utilities";
import { QueryStrip } from "../../../../../query-strip/query-strip";
import { CUSTOM_VIEW } from "../../../../query-bar.constants";
import { findOption, setSlice } from "../../../../query-bar.utilities";

import { toLinkedViews, toShownView, toViewed } from "./view-strip.utilities";

import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  AnyCatalogStripProperties,
  QueryState,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's properties, and where a view's row links. */
export interface ViewStripProperties extends AnyCatalogStripProperties {
  /**
   * The link to the query picking a view sets; none leaves its row plain.
   */
  toHref?: ((next: QueryState) => string | undefined) | undefined;
}

// 🧩 Component

/**
 * Renders the view strip: a preset view of the query, or Custom while none is picked.
 */
export function ViewStrip(
  properties: Readonly<ViewStripProperties>,
): ReactNode {
  const {
    catalog,
    className,
    icon = Eye,
    onChange,
    toHref,
    value,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const views = [CUSTOM_VIEW, ...catalog.views];
  const { required } = findRequired(value.filtering?.rules ?? [], catalog);
  const view = toShownView(catalog.views, value, required) ?? CUSTOM_VIEW.slug;
  const shown = findOption(views, view);
  const menu: QueryMenuModel = {
    items: toNodes([
      CUSTOM_VIEW,
      ...toLinkedViews(value, catalog.views, { required, toHref }),
    ]),
    multiple: false,
    onValueChange: toSingle((next) => {
      // Picking the view again clears it, as picking Custom does.
      const isCleared = next === view || next === CUSTOM_VIEW.slug;

      if (isCleared && value.viewing === undefined) return;

      onChange(
        isCleared
          ? setSlice(value, "viewing", undefined)
          : setSlice(
              toViewed(value, findOption(views, next), required),
              "viewing",
              { view: next },
            ),
      );
    }),
    value: [view],
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  const { after = [], before = [] } = properties.facets ?? {};

  // With nothing to pick, and no view named by a link, there is no strip.
  if (
    catalog.views.length + after.length + before.length === 0 &&
    value.viewing === undefined
  ) {
    return null;
  }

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
            icon: shown?.icon,
            key: view,
            label: shown?.name ?? view,
            menu,
          },
        ],
        icon,
        menu,
        title: "View",
      }}
      renderInPlace={properties.renderInPlace}
    />
  );
}
