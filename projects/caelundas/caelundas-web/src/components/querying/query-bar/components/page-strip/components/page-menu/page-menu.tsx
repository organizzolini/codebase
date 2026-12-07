import { Button, ButtonGroup } from "@codebase/presentation";

import { usePageStrip } from "../../../../../../../hooks/query-strip/use-page-strip/use-page-strip";
import { PAGE_SIZES } from "../../page-strip.constants";

import type { PageData } from "../../../../../../calendar/events-calendar/components/events-api/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The page answered and the handlers that change it. */
export interface PageMenuProperties {
  className?: string;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
  page: PageData;
}

// 🧩 Component

/**
 * Renders what the Page button opens: the page sizes, then a button per page with the rows it covers.
 */
export function PageMenu(properties: Readonly<PageMenuProperties>): ReactNode {
  const { className, onPageChange, onSizeChange, page } = properties;

  // 🪝 Hooks
  const { getPageRange } = usePageStrip();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="page-menu"
    >
      <ButtonGroup
        aria-label="Per page"
        className="flex-wrap"
      >
        {PAGE_SIZES.map((option) => (
          <Button
            key={option}
            aria-pressed={option === page.size}
            onClick={() => {
              onSizeChange(option);
            }}
            size="sm"
            variant={option === page.size ? "default" : "outline"}
          >
            {option}
          </Button>
        ))}
      </ButtonGroup>
      <ul
        aria-label="Pages"
        className="mt-3 flex max-h-64 flex-col gap-1 overflow-auto"
      >
        {Array.from({ length: page.count }, (_value, index) => index + 1).map(
          (number) => (
            <li key={number}>
              <Button
                aria-current={number === page.number ? "page" : undefined}
                aria-label={`Page ${String(number)}`}
                className="w-full justify-start"
                onClick={() => {
                  onPageChange(number);
                }}
                size="sm"
                variant={number === page.number ? "secondary" : "ghost"}
              >
                <span>Page {number}</span>
                <span className="text-muted-foreground ml-auto text-xs tabular-nums">
                  {getPageRange(number, page.size, page.total)}
                </span>
              </Button>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
