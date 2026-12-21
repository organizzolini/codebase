import { SlidersHorizontal } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { nameOf, toNodes, toPickFacets } from "../../query-bar.utilities";

import type { QueryBarStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🧩 Component

/**
 * Renders the display strip: the display options drawn over the results.
 */
export function DisplayStrip(
  properties: Readonly<QueryBarStripProperties>,
): ReactNode {
  const { catalog, onChange, value } = properties;

  // 🎨 Markup
  return (
    <QueryStrip
      model={{
        facets: toPickFacets(
          value.display.map((slug) => ({
            name: nameOf(catalog.displays, slug),
            value: slug,
          })),
          (removed) => {
            onChange({
              ...value,
              display: value.display.filter((slug) => slug !== removed),
            });
          },
        ),
        icon: SlidersHorizontal,
        menu: {
          items: toNodes(catalog.displays),
          multiple: true,
          onValueChange: (display) => {
            onChange({ ...value, display });
          },
          value: value.display,
        },
        title: "Display",
      }}
    />
  );
}
