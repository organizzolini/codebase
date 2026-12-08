import {
  ButtonGroup,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { QUERY_STRIP_MENU_CLASS_NAME } from "../../query-strip.constants";

import { QueryFacetButton } from "./components/query-facet-button/query-facet-button";
import { QueryFacetEllipsis } from "./components/query-facet-ellipsis/query-facet-ellipsis";

import type { QueryFacetButtonProperties } from "./components/query-facet-button/query-facet-button";
import type { QueryFacetEllipsisProperties } from "./components/query-facet-ellipsis/query-facet-ellipsis";
import type { ReactNode } from "react";

// 🔖 Type

/** The facet's button, the menu it opens, and its ellipsis. */
export interface QueryFacetProperties {
  button: QueryFacetButtonProperties;
  className?: string;
  /**
   * Draws the ellipsis beside the button; the facet has none when absent.
   */
  ellipsis?: QueryFacetEllipsisProperties | undefined;
  /**
   * What the button opens in a popover; the button is plain when absent.
   */
  menu?: ReactNode;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /**
   * Whether the menu is open, when the caller holds that.
   */
  open?: boolean | undefined;
}

// 🧩 Component

/**
 * Renders one facet as its button joined to an optional ellipsis, the button opening its menu.
 */
export function QueryFacet(
  properties: Readonly<QueryFacetProperties>,
): ReactNode {
  const { button, className, ellipsis, menu, onOpenChange, open } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const hasMenu = menu !== undefined && menu !== null;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <ButtonGroup
      className={className}
      data-slot="query-facet"
      data-strip-item=""
      data-testid="query-facet"
    >
      {hasMenu ? (
        <Popover
          onOpenChange={onOpenChange}
          open={open}
        >
          <PopoverTrigger render={<QueryFacetButton {...button} />} />
          <PopoverContent
            align="start"
            aria-label={`${button.title ?? button.label} menu`}
            className={QUERY_STRIP_MENU_CLASS_NAME}
          >
            {menu}
          </PopoverContent>
        </Popover>
      ) : (
        <QueryFacetButton {...button} />
      )}
      {ellipsis === undefined ? null : <QueryFacetEllipsis {...ellipsis} />}
    </ButtonGroup>
  );
}
