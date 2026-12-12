import { Layers } from "lucide-react";
import { createElement } from "react";

import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZES,
  TITLE,
} from "../../../components/querying/query-bar/components/page-strip/page-strip.constants";
import { usePageQuery } from "../../query/use-page-query/use-page-query";

import type { QueryMenuModel } from "../../../components/controls/query-strip/query-strip.types";
import type { PageData } from "../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  UsePageStripProperties,
  UsePageStripResult,
} from "./use-page-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the Page strip's model: the list of pages and the sizes, the range shown and the steps between pages, written to the link.
 */
export function usePageStrip(
  properties: Readonly<UsePageStripProperties>,
): UsePageStripResult {
  const { page = null } = properties;

  // 🪝 Hooks
  const { onChange } = usePageQuery();

  // 🏗 Setup
  const current = page ?? {
    count: 1,
    number: 1,
    size: DEFAULT_PAGE_SIZE,
    total: 0,
  };

  // 💪 Handlers
  const menu: QueryMenuModel = {
    cascade: false,
    items: listPages(current),
    multiple: false,
    onValueChange: ([picked]) => {
      const number = Number(picked);

      if (Number.isInteger(number)) {
        onChange({ page: number });
      }
    },
    placeholder: "Search pages...",
    value: [String(current.number)],
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    hint: undefined,
    icon: createElement(Layers, { "aria-hidden": "true" }),
    menu,
    onNext:
      current.number >= current.count
        ? undefined
        : () => {
            onChange({ page: current.number + 1 });
          },
    onPrevious:
      current.number <= 1
        ? undefined
        : () => {
            onChange({ page: current.number - 1 });
          },
    range: getShownRange(current),
    sizes: {
      label: "Per page",
      onValueChange: (size) => {
        onChange({ size: Number(size) });
      },
      options: PAGE_SIZES.map((size) => ({
        label: String(size),
        value: String(size),
      })),
      value: String(current.size),
    },
    title: TITLE,
  };
}

// 🔏 Private Functions

/**
 * The rows a page covers in the whole list, such as "26–50"; the last page ends where the list does.
 */
function getPageRange(page: number, size: number, total: number): string {
  const start = (page - 1) * size + 1;
  const end = Math.max(start, Math.min(page * size, total));

  return `${String(start)}–${String(end)}`;
}

/**
 * The rows the page shows, as "1 to 25 of 130"; "0 to 0 of 0" for an empty list.
 */
function getShownRange(page: PageData): string {
  const first = page.total === 0 ? 0 : (page.number - 1) * page.size + 1;
  const last = Math.min(page.number * page.size, page.total);

  return `${String(first)} to ${String(last)} of ${String(page.total)}`;
}

/**
 * A row for each page, with the rows it covers at its right.
 */
function listPages(page: PageData): CascaderNode[] {
  const rows: CascaderNode[] = [];

  for (let number = 1; number <= page.count; number += 1) {
    rows.push({
      label: `Page ${String(number)}`,
      trailing: getPageRange(number, page.size, page.total),
      value: String(number),
    });
  }

  return rows;
}
