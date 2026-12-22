import { Eye } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { nameOf, setSlice, toNodes, toSingle } from "../../query-bar.utilities";

import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../query-strip/query-strip.types";
import type { QueryBarStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the view strip: a preset view of the query, picked again to clear.
 */
export function ViewStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const { catalog, className, onChange, value } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const view = value.viewing?.view;
  const menu: QueryMenuModel = {
    items: toNodes(catalog.views),
    multiple: false,
    onValueChange: toSingle((next) => {
      onChange(
        setSlice(value, "viewing", next === view ? undefined : { view: next }),
      );
    }),
    value: view === undefined ? [] : [view],
  };
  const facets: QueryFacetModel[] =
    view === undefined
      ? []
      : [{ key: view, label: nameOf(catalog.views, view), menu }];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStrip
      className={className}
      model={{
        closeOnPick: true,
        facets,
        icon: Eye,
        menu,
        title: "View",
      }}
    />
  );
}
