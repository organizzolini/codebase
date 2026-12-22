import { cn } from "cn";
import { ArrowDown, ArrowUp } from "lucide-react";

import { Button } from "../../../../ui/button";
import { ButtonGroup } from "../../../../ui/button-group";
import { QUERY_FACET_PARTS_CLASS_NAME } from "../../query-strip.constants";
import { QueryFacetOptionsMenu } from "../query-facet-options-menu/query-facet-options-menu";
import { QueryMenuPopover } from "../query-menu-popover/query-menu-popover";

import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../query-strip.types";
import type { ReactElement, ReactNode } from "react";

// 🔖 Type

/** The facet to draw. */
export interface QueryFacetProperties {
  className?: string | undefined;
  facet: QueryFacetModel;
}

// 🧩 Component

/**
 * Renders one facet as joined buttons, each opening a menu, then its ellipsis.
 */
export function QueryFacet(
  properties: Readonly<QueryFacetProperties>,
): ReactNode {
  const { className, facet } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const Arrow = facet.direction === "ASCENDING" ? ArrowUp : ArrowDown;
  const name = facet.direction === "ASCENDING" ? "ascending" : "descending";
  const first = {
    ...facet,
    title:
      facet.direction === undefined
        ? facet.title
        : `Sorted by ${facet.label}, ${name}`,
  };

  // 💪 Handlers
  const toButton = (
    segment: QueryFacetSegmentModel,
    arrow?: ReactNode,
  ): ReactElement => {
    const trigger = (
      <Button
        aria-label={segment.title ?? segment.label}
        className="bg-background dark:bg-input/30"
        size="sm"
        title={segment.title}
        variant="outline"
      >
        <span className="max-w-64 truncate">{segment.label}</span>
        {arrow}
      </Button>
    );

    return (
      <div
        key={segment === first ? "label" : segment.key}
        className="contents"
        data-facet-part=""
        data-slot="query-facet-part"
      >
        {segment.menu === undefined && segment.panel === undefined ? (
          trigger
        ) : (
          <QueryMenuPopover
            closeOnPick={segment.menu?.multiple !== true}
            menu={segment.menu}
            onOpen={segment.onOpen}
            panel={segment.panel}
            title={segment.title ?? segment.label}
            trigger={trigger}
          />
        )}
      </div>
    );
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <ButtonGroup
      className={cn(QUERY_FACET_PARTS_CLASS_NAME, className)}
      data-slot="query-facet"
      data-strip-item=""
      data-testid="query-facet"
    >
      {toButton(
        first,
        facet.direction === undefined ? null : <Arrow aria-hidden="true" />,
      )}
      {facet.segments?.map((segment) => toButton(segment))}
      {facet.options === undefined ? null : (
        <QueryFacetOptionsMenu
          label={facet.label}
          options={facet.options}
        />
      )}
    </ButtonGroup>
  );
}
