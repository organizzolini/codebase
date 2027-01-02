import { useQueryCatalog } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useQuerySlices } from "../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { useMenuNodes } from "../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { useMenuKeys } from "../../../../../query-menu-tree/hooks/use-menu-keys/use-menu-keys";
import { QueryStrip } from "../../../../../query-strip/query-strip";
import {
  CUSTOM_VIEW,
  STRIP_ICONS,
  STRIP_MENUS,
} from "../../../../query-bar.constants";

import { useShownView } from "./hooks/use-shown-view/use-shown-view";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  QueryBarStripProperties,
  QueryCatalogOption,
} from "../../../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's properties, and where a view's row links. */
export interface ViewStripProperties extends QueryBarStripProperties {
  /**
   * The link to the query picking a view sets, asked for as the menu opens.
   */
  toHref?: ((next: QueryState) => string) | undefined;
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
    icon = STRIP_ICONS.view,
    onChange,
    toHref,
    value,
  } = properties;

  // 🪝 Hooks
  const { isModified } = useMenuKeys();
  const { findOption, setSlice } = useQueryCatalog();
  const { findRequired } = useQuerySlices();
  const { toLinkedViews, toShownView, toViewed } = useShownView();
  const { toNodes, toSingle } = useMenuNodes();

  // 🏗 Setup
  const { required } = findRequired(value.filtering?.rules ?? [], catalog);
  const view =
    toShownView(catalog.views, value, { findOption, required }) ??
    CUSTOM_VIEW.slug;
  // A view only the link names is a row too, so picking it again clears it.
  const unknown: QueryCatalogOption = { name: view, slug: view };
  const shown = findOption([CUSTOM_VIEW, ...catalog.views], view) ?? unknown;
  const menu: QueryMenuModel = {
    items: toNodes([
      ...(shown === unknown ? [unknown] : []),
      ...toLinkedViews(value, catalog.views, {
        isModified,
        required,
        setSlice,
        toHref,
      }),
    ]),
    multiple: false,
    onValueChange: toSingle((next) => {
      // Picking the view again clears it.
      onChange(
        next === view
          ? setSlice(value, "viewing", undefined)
          : setSlice(
              toViewed(value, findOption(catalog.views, next), required),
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
      menus={{ ...STRIP_MENUS.view, ...properties.menus }}
      model={{
        closeOnPick: true,
        facets: [
          {
            icon: shown.icon,
            key: view,
            label: shown.name,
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
