import { QUERY_FACET_CLASS_NAME } from "../../query-strip.constants";

import { QueryFacetEllipsis } from "./components/query-facet-ellipsis/query-facet-ellipsis";
import { QueryFacetSegment } from "./components/query-facet-segment/query-facet-segment";

import type { QueryFacetButtonProperties } from "../../../query-facet-button/query-facet-button";
import type { QueryFacetEllipsisProperties } from "./components/query-facet-ellipsis/query-facet-ellipsis";
import type { QueryFacetSegmentProperties } from "./components/query-facet-segment/query-facet-segment";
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
  /**
   * Further buttons joined after the first, each with its own menu, as a filter's operation and value.
   */
  segments?: readonly QueryFacetSegmentProperties[] | undefined;
}

// 🧩 Component

/**
 * Renders one facet as its button and segments joined to an optional ellipsis, each opening its menu.
 */
export function QueryFacet(
  properties: Readonly<QueryFacetProperties>,
): ReactNode {
  const {
    button,
    className = QUERY_FACET_CLASS_NAME,
    ellipsis,
    menu,
    onOpenChange,
    open,
    segments,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-slot="query-facet"
      data-strip-item=""
      data-testid="query-facet"
      role="group"
    >
      <QueryFacetSegment
        button={button}
        menu={menu}
        onOpenChange={onOpenChange}
        open={open}
      />
      {segments?.map((segment) => (
        <QueryFacetSegment
          key={segment.id ?? segment.button.label}
          {...segment}
        />
      ))}
      {ellipsis === undefined ? null : <QueryFacetEllipsis {...ellipsis} />}
    </div>
  );
}
