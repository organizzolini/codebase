import { Rows3 } from "lucide-react";

import { QueryPagerMenu } from "../../../query-pager/components/query-pager-menu/query-pager-menu";
import { QueryPager } from "../../../query-pager/query-pager";
import { QueryStrip } from "../../../query-strip/query-strip";
import { DEFAULT_PAGE_SIZE } from "../../query-bar.constants";
import { setSlice } from "../../query-bar.utilities";

import type { QueryBarStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's properties, and how many rows it pages. */
export interface PageStripProperties extends QueryBarStripProperties {
  total?: number | undefined;
}

// 🧩 Component

/**
 * Renders the page strip: the rows shown, a step to the page before or after, and the page sizes and pages.
 */
export function PageStrip(
  properties: Readonly<PageStripProperties>,
): ReactNode {
  const { className, icon = Rows3, onChange, total, value } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const { page, size } = value.pagination ?? {
    page: 1,
    size: DEFAULT_PAGE_SIZE,
  };
  const shared = {
    onChange: (pagination: { page: number; size: number }): void => {
      onChange(setSlice(value, "pagination", pagination));
    },
    page,
    size,
    sizes: properties.catalog.pageSizes,
    title: "Page",
    total,
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryStrip
      added={properties.facets}
      className={className}
      model={{
        extra: <QueryPager {...shared} />,
        facets: [],
        icon,
        panel: (close) => (
          <QueryPagerMenu
            {...shared}
            onClose={close}
          />
        ),
        title: "Page",
      }}
    />
  );
}
