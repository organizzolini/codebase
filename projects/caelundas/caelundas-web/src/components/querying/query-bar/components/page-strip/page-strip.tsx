import { ChevronLeft, ChevronRight, Layers } from "lucide-react";

import {
  Button,
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useStripLines } from "../../../../../hooks/use-strip-lines/use-strip-lines";
import { BUTTON_STRIP_CLASS_NAME } from "../../../../../hooks/use-strip-lines/use-strip-lines.constants";

import { PageMenu } from "./components/page-menu/page-menu";
import { TITLE } from "./page-strip.constants";
import { getShownRange } from "./page-strip.utilities";

import type { LayoutName } from "../../../../../hooks/use-layout-params/layout-names.types";
import type { PageData } from "../../../../calendar/events-calendar/components/events-api/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The layout, the page answered and the handlers that move it. */
export interface PageStripProperties {
  className?: string;
  layout: LayoutName;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
  /** Where the page sits; the strip draws nothing without it. */
  page: null | PageData | undefined;
}

// 🧩 Component

/** Renders the Page button, the range of rows shown, and buttons to step between pages. */
export function PageStrip(
  properties: Readonly<PageStripProperties>,
): ReactNode {
  const { className, layout, onPageChange, onSizeChange, page } = properties;

  // 🪝 Hooks
  const { reference } = useStripLines(layout === "table");

  // 🏗 Setup

  // 💪 Handlers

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
        onPageChange={onPageChange}
        onSizeChange={onSizeChange}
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
            onPageChange(page.number - 1);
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
            onPageChange(page.number + 1);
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
