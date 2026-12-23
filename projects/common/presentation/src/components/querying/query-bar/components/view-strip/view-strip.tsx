import { Eye } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { CUSTOM_VIEW } from "../../query-bar.constants";
import {
  findOption,
  nameOf,
  setSlice,
  toNodes,
  toSingle,
} from "../../query-bar.utilities";

import type { QueryMenuModel } from "../../../query-strip/query-strip.types";
import type { QueryBarStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the view strip: a preset view of the query, or Custom while none is picked.
 */
export function ViewStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const { catalog, className, icon = Eye, onChange, value } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const views = [CUSTOM_VIEW, ...catalog.views];
  const view = value.viewing?.view ?? CUSTOM_VIEW.slug;
  const menu: QueryMenuModel = {
    items: toNodes(views),
    multiple: false,
    onValueChange: toSingle((next) => {
      // Picking the view again clears it, as picking Custom does.
      const isCleared = next === view || next === CUSTOM_VIEW.slug;

      if (isCleared && value.viewing === undefined) return;

      onChange(
        setSlice(value, "viewing", isCleared ? undefined : { view: next }),
      );
    }),
    value: [view],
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
            icon: findOption(views, view)?.icon,
            key: view,
            label: nameOf(views, view),
            menu,
          },
        ],
        icon,
        menu,
        title: "View",
      }}
    />
  );
}
