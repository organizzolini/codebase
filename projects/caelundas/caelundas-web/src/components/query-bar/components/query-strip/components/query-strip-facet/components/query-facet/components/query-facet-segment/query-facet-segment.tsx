import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { QueryFacetButton } from "../../../../../../../page-strip/components/query-facet-button/query-facet-button";
import { QUERY_STRIP_MENU_CLASS_NAME } from "../../../../../../query-strip.constants";

import type { QueryFacetButtonProperties } from "../../../../../../../page-strip/components/query-facet-button/query-facet-button";
import type { ReactNode } from "react";

// 🔖 Type

/** One button of a facet and the menu it opens. */
export interface QueryFacetSegmentProperties {
  button: QueryFacetButtonProperties;
  /**
   * Names the segment among its facet's, so its menu survives a label change.
   */
  id?: string;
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
 * Renders one button of a facet, opening its menu in a popover when it has one.
 */
export function QueryFacetSegment(
  properties: Readonly<QueryFacetSegmentProperties>,
): ReactNode {
  const { button, menu, onOpenChange, open } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (menu === undefined || menu === null) {
    return <QueryFacetButton {...button} />;
  }

  // 🎨 Markup
  return (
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
  );
}
