import { Eye } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { nameOf, setSlice, toNodes, toSingle } from "../../query-bar.utilities";

import type { QueryBarStripProperties } from "../../query-bar.types";
import type { QueryFacetModel } from "../../../query-strip/query-strip.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the view strip: a preset view of the query, picked again to clear.
 */
export function ViewStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const { catalog, onChange, value } = properties;

  // 🏗 Setup
  const view = value.viewing?.view;
  const clear = (): void => {
    onChange(setSlice(value, "viewing", undefined));
  };
  const facets: QueryFacetModel[] =
    view === undefined
      ? []
      : [
          {
            key: view,
            label: nameOf(catalog.views, view),
            onPress: clear,
            title: `Clear ${nameOf(catalog.views, view)}`,
          },
        ];

  // 🎨 Markup
  return (
    <QueryStrip
      model={{
        closeOnPick: true,
        facets,
        icon: Eye,
        menu: {
          items: toNodes(catalog.views),
          multiple: false,
          onValueChange: toSingle((next) => {
            onChange(
              setSlice(
                value,
                "viewing",
                next === view ? undefined : { view: next },
              ),
            );
          }),
          value: view === undefined ? [] : [view],
        },
        title: "View",
      }}
    />
  );
}
