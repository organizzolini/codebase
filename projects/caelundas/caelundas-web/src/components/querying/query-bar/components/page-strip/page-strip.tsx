import { ChevronLeft, ChevronRight, Layers } from "lucide-react";

import {
  Button,
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { usePageStrip } from "../../../../../hooks/query-strip/use-page-strip/use-page-strip";
import { useStripLines } from "../../../../../hooks/query/use-fold-query/hooks/use-strip-lines/use-strip-lines";
import { BUTTON_STRIP_CLASS_NAME } from "../../../../../hooks/query/use-fold-query/hooks/use-strip-lines/use-strip-lines.constants";
import { usePageQuery } from "../../../../../hooks/query/use-page-query/use-page-query";

import { PageMenu } from "./components/page-menu/page-menu";
import { TITLE } from "./page-strip.constants";

import type { LayoutName } from "../../../../../hooks/layout/use-layout-parameters/layout-names.types";
import type { PageData } from "../../../../calendar/events-calendar/components/events-api/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The layout and the page answered; the strip moves the page itself. */
export interface PageStripProperties {
  className?: string;
  layout: LayoutName;
  /** Where the page sits; the strip draws nothing without it. */
  page: null | PageData | undefined;
}

// 🧩 Component

/** Renders the Page button, the range of rows shown, and buttons to step between pages. */
export function PageStrip(
  properties: Readonly<PageStripProperties>,
): ReactNode {
  const { className, layout, page } = properties;

  // 🪝 Hooks
  const { reference } = useStripLines(layout === "table");
  const { onChange } = usePageQuery();
  const { getShownRange } = usePageStrip();

  // 🏗 Setup

  // 💪 Handlers
  const handlePageChange = (next: number): void => {
    onChange({ page: next });
  };
  const handlePageSizeChange = (next: number): void => {
    onChange({ size: next });
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout !== "table" || page === null || page === undefined) {
    return null;
  }

  // 🎨 Markup
  const range = getShownRange(page);
  const content = (
    <PopoverContent
      align="start"
      aria-label="Pages"
      className="w-64 max-w-[90vw] p-3"
    >
      <PageMenu
        onPageChange={handlePageChange}
        onSizeChange={handlePageSizeChange}
        page={page}
      />
    </PopoverContent>
  );

  return (
    <div
      className={className}
      data-testid="page-strip"
    >
      <ButtonGroup
        ref={reference}
        aria-label={TITLE}
        className={BUTTON_STRIP_CLASS_NAME}
        data-strip-buttons=""
      >
        <Popover>
          <PopoverTrigger
            render={
              <Button
                size="sm"
                variant="outline"
              >
                <Layers aria-hidden="true" />
                {TITLE}
              </Button>
            }
          />
          {content}
        </Popover>
        <Button
          aria-label="Previous page"
          disabled={page.number <= 1}
          onClick={() => {
            handlePageChange(page.number - 1);
          }}
          size="icon-sm"
          variant="outline"
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
        <Popover>
          <PopoverTrigger
            render={
              <Button
                aria-label={`${TITLE} ${range}`}
                size="sm"
                variant="outline"
              >
                {range}
              </Button>
            }
          />
          {content}
        </Popover>
        <Button
          aria-label="Next page"
          disabled={page.number >= page.count}
          onClick={() => {
            handlePageChange(page.number + 1);
          }}
          size="icon-sm"
          variant="outline"
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </ButtonGroup>
    </div>
  );
}
