import { ArrowDown, ArrowUp } from "lucide-react";

import { Button } from "../../../../ui/button";
import { ButtonGroup } from "../../../../ui/button-group";
import { QueryMenuPopover } from "../query-menu-popover/query-menu-popover";

import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../query-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The facet to draw. */
export interface QueryFacetProperties {
  facet: QueryFacetModel;
}

// 🧩 Component

/**
 * Renders one facet as joined buttons, each pressing or opening a menu, with its children nested beneath.
 */
export function QueryFacet(
  properties: Readonly<QueryFacetProperties>,
): ReactNode {
  const { facet } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const Arrow = facet.direction === "ASCENDING" ? ArrowUp : ArrowDown;
  const name = facet.direction === "ASCENDING" ? "ascending" : "descending";

  // 💪 Handlers
  const toButton = (segment: QueryFacetSegmentModel): ReactNode => {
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
      </Button>
    );

    return segment.menu === undefined ? (
      <span key={segment.key}>{trigger}</span>
    ) : (
      <QueryMenuPopover
        key={segment.key}
        closeOnPick
        menu={segment.menu}
        title={segment.title ?? segment.label}
        trigger={trigger}
      />
    );
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <>
      <ButtonGroup data-testid="query-facet">
        {toButton({
          ...facet,
          title:
            facet.direction === undefined
              ? facet.title
              : `Sorted by ${facet.label}, ${name}`,
        })}
        {facet.direction === undefined ? null : (
          <Arrow
            aria-hidden="true"
            className="size-3.5 self-center"
          />
        )}
        {facet.segments?.map((segment) => toButton(segment))}
        {facet.content}
      </ButtonGroup>
      {facet.children === undefined ? null : (
        <div className="border-border flex flex-wrap items-center gap-2 border-l pl-2">
          {facet.children.map((child) => (
            <QueryFacet
              key={child.key}
              facet={child}
            />
          ))}
        </div>
      )}
    </>
  );
}
