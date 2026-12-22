import { Rows3 } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { DEFAULT_PAGE_SIZE } from "../../query-bar.constants";
import { setSlice } from "../../query-bar.utilities";

import { QueryPagerMenu } from "./components/query-pager/components/query-pager-menu/query-pager-menu";
import { QueryPager } from "./components/query-pager/query-pager";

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
  const { onChange, total, value } = properties;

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
    title: "Page",
    total,
  };

  // 🎨 Markup
  return (
    <QueryStrip
      model={{
        extra: <QueryPager {...shared} />,
        facets: [],
        icon: Rows3,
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
