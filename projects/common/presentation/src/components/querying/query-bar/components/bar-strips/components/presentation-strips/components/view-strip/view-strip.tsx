import { Eye } from "lucide-react";

import { useQueryCatalog } from "../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useQuerySlices } from "../../../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { useMenuNodes } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { useMenuKeys } from "../../../../../../../query-menu-tree/hooks/use-menu-keys/use-menu-keys";
import { QueryStrip } from "../../../../../../../query-strip/query-strip";
import { CUSTOM_VIEW } from "../../../../../../query-bar.constants";

import { useShownView } from "./hooks/use-shown-view/use-shown-view";

import type { QueryMenuModel } from "../../../../../../../query-strip/query-strip.types";
import type {
  QueryBarStripProperties,
  QueryState,
} from "../../../../../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's properties, and where a view's row links. */
export interface ViewStripProperties extends QueryBarStripProperties {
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
  const { isModified } = useMenuKeys();
  const { findOption, setSlice } = useQueryCatalog();
  const { findRequired } = useQuerySlices();
  const { toLinkedViews, toShownView, toViewed } = useShownView();
  const { toNodes, toSingle } = useMenuNodes();

  // 🏗 Setup
  const views = [CUSTOM_VIEW, ...catalog.views];
  const { required } = findRequired(value.filtering?.rules ?? [], catalog);
  const view =
    toShownView(catalog.views, value, { findOption, required }) ??
    CUSTOM_VIEW.slug;
  const shown = findOption(views, view);
  const menu: QueryMenuModel = {
    items: toNodes([
      CUSTOM_VIEW,
      ...toLinkedViews(value, catalog.views, {
        isModified,
        required,
        setSlice,
        toHref,
      }),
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
