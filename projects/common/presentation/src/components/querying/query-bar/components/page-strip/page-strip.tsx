import { Rows3 } from "lucide-react";

import { QueryStrip } from "../../../query-strip/query-strip";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "../../query-bar.constants";
import { setSlice, toSingle } from "../../query-bar.utilities";

import type { QueryBarStripProperties } from "../../query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The strip's properties, and how many rows it pages. */
export interface PageStripProperties extends QueryBarStripProperties {
  total?: number | undefined;
}

// 🧩 Component

/**
 * Renders the page strip: the rows per page and a step to the page before or after.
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
  const last =
    total === undefined ? undefined : Math.max(1, Math.ceil(total / size));
  const goTo = (next: number): void => {
    onChange(setSlice(value, "pagination", { page: next, size }));
  };

  // 🎨 Markup
  return (
    <QueryStrip
      model={{
        closeOnPick: true,
        facets: [
          {
            disabled: page <= 1,
            key: "previous",
            label: "‹",
            onPress: () => {
              goTo(page - 1);
            },
            title: "Previous page",
          },
          {
            key: "page",
            label:
              last === undefined
                ? `Page ${page}`
                : `Page ${page} of ${last} (${total} total)`,
          },
          {
            disabled: last !== undefined && page >= last,
            key: "next",
            label: "›",
            onPress: () => {
              goTo(page + 1);
            },
            title: "Next page",
          },
        ],
        icon: Rows3,
        menu: {
          items: PAGE_SIZES.map((rows) => ({
            label: `${rows} per page`,
            value: String(rows),
          })),
          multiple: false,
          onValueChange: toSingle((rows) => {
            onChange(
              setSlice(value, "pagination", { page: 1, size: Number(rows) }),
            );
          }),
          value: [String(size)],
        },
        title: "Page",
      }}
    />
  );
}
