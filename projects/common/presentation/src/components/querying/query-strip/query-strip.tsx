import { Button } from "../../ui/button";
import { ButtonGroup } from "../../ui/button-group";

import { QueryFacet } from "./components/query-facet/query-facet";
import { QueryMenuPopover } from "./components/query-menu-popover/query-menu-popover";

import type { QueryStripModel } from "./query-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A strip's model. */
export interface QueryStripProperties {
  className?: string;
  model: QueryStripModel;
}

// 🧩 Component

/**
 * Renders a strip: an opener with its menu, then a button per facet.
 */
export function QueryStrip(
  properties: Readonly<QueryStripProperties>,
): ReactNode {
  const { className = "flex flex-wrap items-center gap-2", model } = properties;
  const { closeOnPick = false, extra, facets, icon: Icon, menu, title } = model;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label={title}
      className={className}
      data-testid="query-strip"
      role="group"
    >
      <ButtonGroup>
        <QueryMenuPopover
          closeOnPick={closeOnPick}
          menu={menu}
          title={title}
          trigger={
            <Button
              size="sm"
              variant="outline"
            >
              <Icon aria-hidden="true" />
              {title}
            </Button>
          }
        />
      </ButtonGroup>
      {facets.map((facet) => (
        <QueryFacet
          key={facet.key}
          facet={facet}
        />
      ))}
      {extra}
    </div>
  );
}
