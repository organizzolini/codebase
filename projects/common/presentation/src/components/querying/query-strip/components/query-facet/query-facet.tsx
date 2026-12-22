import { ArrowDown, ArrowUp } from "lucide-react";

import { Button } from "../../../../ui/button";
import { ButtonGroup } from "../../../../ui/button-group";
import { QUERY_FACET_PARTS_CLASS_NAME } from "../../query-strip.constants";
import { QueryFacetOptions } from "../query-facet-options/query-facet-options";
import { QueryMenuPopover } from "../query-menu-popover/query-menu-popover";

import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../query-strip.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The facet to draw. */
export interface QueryFacetProperties {
  /**
   * Facets drawn beneath this one, as a filter's children.
   */
  children?: ReactNode;
  facet: QueryFacetModel;
}

// 🧩 Component

/**
 * Renders one facet as joined buttons, each pressing or opening a menu, then its ellipsis, with its children nested beneath.
 */
export function QueryFacet(
  properties: Readonly<QueryFacetProperties>,
): ReactNode {
  const { children, facet } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const Arrow = facet.direction === "ASCENDING" ? ArrowUp : ArrowDown;
  const name = facet.direction === "ASCENDING" ? "ascending" : "descending";

  // 💪 Handlers
  const toButton = (
    segment: QueryFacetSegmentModel,
    arrow?: ReactNode,
  ): ReactElement => {
    const trigger = (
      <Button
        aria-label={segment.title ?? segment.label}
        className="bg-background dark:bg-input/30"
        disabled={segment.disabled}
        onClick={segment.onPress}
        size="sm"
        title={segment.title}
        variant="outline"
      >
        {segment.label}
        {arrow}
      </Button>
    );

    return (
      <div
        key={segment.key}
        className="contents"
        data-facet-part=""
        data-slot="query-facet-part"
      >
        {segment.menu === undefined && segment.panel === undefined ? (
          trigger
        ) : (
          <QueryMenuPopover
            menu={segment.menu}
            panel={segment.panel}
            title={segment.title ?? segment.label}
            trigger={trigger}
            closeOnPick
          />
        )}
      </div>
    );
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      <ButtonGroup
        className={QUERY_FACET_PARTS_CLASS_NAME}
        data-slot="query-facet"
        data-strip-item=""
        data-testid="query-facet"
      >
        {toButton(
          {
            ...facet,
            title:
              facet.direction === undefined
                ? facet.title
                : `Sorted by ${facet.label}, ${name}`,
          },
          facet.direction === undefined ? null : <Arrow aria-hidden="true" />,
        )}
        {facet.segments?.map((segment) => toButton(segment))}
        {facet.content}
        {facet.options === undefined ? null : (
          <QueryFacetOptions
            label={facet.label}
            options={facet.options}
          />
        )}
      </ButtonGroup>
      {children === undefined ? null : (
        <div className="border-border flex flex-wrap items-center gap-2 border-l pl-2">
          {children}
        </div>
      )}
    </>
  );
}
