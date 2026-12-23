import { cn } from "cn";

import { Button } from "../../ui/button";
import { ButtonGroup } from "../../ui/button-group";
import { QueryMenuPopover } from "../query-strip/components/query-menu-popover/query-menu-popover";
import { QUERY_FACET_PARTS_CLASS_NAME } from "../query-strip/query-strip.constants";

import { QueryPagerMenu } from "./components/query-pager-menu/query-pager-menu";
import { COUNT_FORMAT } from "./query-pager.constants";

import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The page shown, the rows there are, and how to move. */
export interface QueryPagerProperties {
  className?: string | undefined;
  onChange: (pagination: { page: number; size: number }) => void;
  page: number;
  size: number;
  /** The page sizes offered. */
  sizes?: readonly number[] | undefined;
  /**
   * What is paged, which names the pager.
   */
  title: string;
  /**
   * How many rows there are; unknown, the pager cannot tell the last page.
   */
  total: number | undefined;
}

// 🧩 Component

/**
 * Renders a pager as one facet: a step back, the rows shown, opening the sizes and pages, and a step on.
 */
export function QueryPager(
  properties: Readonly<QueryPagerProperties>,
): ReactNode {
  const { className, onChange, page, size, sizes, title, total } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const last =
    total === undefined ? undefined : Math.max(1, Math.ceil(total / size));
  const range = toRange(page, size, total);
  const toPart = (button: ReactElement): ReactElement => (
    <div
      className="contents"
      data-facet-part=""
      data-slot="query-facet-part"
    >
      {button}
    </div>
  );
  const toStep = (
    name: string,
    arrow: string,
    next: number | undefined,
  ): ReactElement =>
    toPart(
      <Button
        aria-label={name}
        // A spent step shows no pointer and no hover, yet keeps its focus.
        className="bg-background dark:bg-input/30 data-disabled:pointer-events-none data-disabled:opacity-50"
        disabled={next === undefined}
        onClick={() => {
          onChange({ page: next ?? page, size });
        }}
        size="sm"
        title={name}
        variant="outline"
        // A step off the end keeps its focus.
        focusableWhenDisabled
      >
        {arrow}
      </Button>,
    );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <ButtonGroup
      aria-label={`${title} pager`}
      className={cn(QUERY_FACET_PARTS_CLASS_NAME, className)}
      data-slot="query-facet"
      data-strip-item=""
      data-testid="query-pager"
    >
      {/* From a page past the last, a step back reaches the last. */}
      {toStep(
        "Previous page",
        "‹",
        page > 1 ? Math.min(page - 1, last ?? page) : undefined,
      )}
      {toPart(
        <QueryMenuPopover
          closeOnPick={false}
          panel={(close) => (
            <QueryPagerMenu
              onChange={onChange}
              onClose={close}
              page={page}
              size={size}
              sizes={sizes}
              title={title}
              total={total}
            />
          )}
          title={title}
          trigger={
            <Button
              aria-label={`${title} ${range}`}
              className="bg-background dark:bg-input/30 tabular-nums"
              size="sm"
              variant="outline"
            >
              {range}
            </Button>
          }
        />,
      )}
      {toStep(
        "Next page",
        "›",
        last === undefined || page < last ? page + 1 : undefined,
      )}
    </ButtonGroup>
  );
}

// 🔏 Private Functions

/** The rows shown, as "1 to 50 of 2,488", else the page alone. */
function toRange(
  page: number,
  size: number,
  total: number | undefined,
): string {
  if (total === undefined) {
    return `Page ${COUNT_FORMAT.format(page)}`;
  }

  if (total === 0) {
    return "0 of 0";
  }

  const first = (page - 1) * size + 1;

  // A stale page past the last shows no rows.
  if (first > total) {
    return `0 of ${COUNT_FORMAT.format(total)}`;
  }

  return `${COUNT_FORMAT.format(first)} to ${COUNT_FORMAT.format(Math.min(page * size, total))} of ${COUNT_FORMAT.format(total)}`;
}
