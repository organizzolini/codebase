import { useId } from "react";

import {
  ButtonGroup,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@codebase/presentation";

import { useTapTooltip } from "../../../../../../../layouts/components/layout-calendar/components/event-calendar/components/event-hover-overlay/hooks/use-tap-tooltip/use-tap-tooltip";
import { QueryFacetButton } from "../../../../../query-facet-button/query-facet-button";
import { QUERY_FACET_PARTS_CLASS_NAME } from "../../../../query-strip.constants";

import { PLAIN_CLASS_NAME } from "./query-facet-locked.constants";

import type { ReactNode } from "react";

// 🔖 Type

/** A locked facet's symbol, label and the reason it is locked. */
export interface QueryFacetLockedProperties {
  className?: string;
  icon?: ReactNode;
  label: string;
  reason: string;
}

// 🧩 Component

/**
 * Renders a facet as a button that opens nothing and explains in a tooltip why the layout sets it.
 */
export function QueryFacetLocked(
  properties: Readonly<QueryFacetLockedProperties>,
): ReactNode {
  const { className = "contents", icon, label, reason } = properties;

  // 🪝 Hooks
  const reasonId = useId();
  const { onOpenChange, open, triggerHandlers } = useTapTooltip();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-strip-facet=""
      data-testid="query-facet-locked"
    >
      <ButtonGroup
        className={QUERY_FACET_PARTS_CLASS_NAME}
        data-slot="query-facet"
        data-strip-item=""
        data-testid="query-facet"
      >
        <Tooltip
          onOpenChange={onOpenChange}
          open={open}
        >
          <TooltipTrigger
            closeOnClick={false}
            render={
              <QueryFacetButton
                aria-describedby={reasonId}
                aria-disabled="true"
                buttonClassName={PLAIN_CLASS_NAME}
                icon={icon}
                label={label}
                {...triggerHandlers}
              />
            }
          />
          <TooltipContent
            aria-hidden="true"
            role="tooltip"
          >
            {reason}
          </TooltipContent>
        </Tooltip>
        <span
          id={reasonId}
          hidden
        >
          {reason}
        </span>
      </ButtonGroup>
    </div>
  );
}
