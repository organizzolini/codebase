import {
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { usePageStrip } from "../../../../../hooks/query-strip/use-page-strip/use-page-strip";
import { QueryMenuOptionButtonGroup } from "../../../../controls/query-menu-option-button-group/query-menu-option-button-group";
import { QueryMenuTree } from "../../../../controls/query-menu-tree/query-menu-tree";
import { QueryButton } from "../../../../controls/query-strip/components/query-button/query-button";
import { QueryFacetButton } from "../../../../controls/query-strip/components/query-facet/components/query-facet-button/query-facet-button";
import { QueryStrip } from "../../../../controls/query-strip/query-strip";
import { QUERY_STRIP_MENU_CLASS_NAME } from "../../../../controls/query-strip/query-strip.constants";

import { PageFacetArrow } from "./components/page-facet-arrow/page-facet-arrow";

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

/** Renders the Page button, then arrows around the rows shown, all opening the page sizes and pages. */
export function PageStrip(
  properties: Readonly<PageStripProperties>,
): ReactNode {
  const { className, layout, page } = properties;

  // 🪝 Hooks
  const { hint, icon, menu, onNext, onPrevious, range, sizes, title } =
    usePageStrip({ page });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout !== "table" || page === null || page === undefined) {
    return null;
  }

  // 🎨 Markup
  const content = (
    <PopoverContent
      align="start"
      aria-label={`${title} menu`}
      className={QUERY_STRIP_MENU_CLASS_NAME}
    >
      <div className="border-b p-2">
        <QueryMenuOptionButtonGroup {...sizes} />
      </div>
      <QueryMenuTree {...menu} />
    </PopoverContent>
  );

  return (
    <div
      className={className}
      data-testid="page-strip"
    >
      <QueryStrip
        fold={undefined}
        names={[]}
        opener={
          <Popover>
            <PopoverTrigger
              render={
                <QueryButton
                  hint={hint}
                  icon={icon}
                  title={title}
                />
              }
            />
            {content}
          </Popover>
        }
        title={title}
      >
        <ButtonGroup
          data-slot="query-facet"
          data-strip-item=""
          data-testid="page-facet"
        >
          <PageFacetArrow
            direction="previous"
            onStep={onPrevious}
          />
          <Popover>
            <PopoverTrigger
              render={
                <QueryFacetButton
                  aria-label={`${title} ${range}`}
                  label={range}
                />
              }
            />
            {content}
          </Popover>
          <PageFacetArrow
            direction="next"
            onStep={onNext}
          />
        </ButtonGroup>
      </QueryStrip>
    </div>
  );
}
