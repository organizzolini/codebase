import { cn } from "cn";
import { useId } from "react";

import { ButtonGroup } from "../../../../../../ui/button-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../../../../ui/tooltip";
import { QUERY_FACET_PARTS_CLASS_NAME } from "../../../../query-strip.constants";
import { QueryFacetButton } from "../query-facet-button/query-facet-button";

import { useTapTooltip } from "./hooks/use-tap-tooltip/use-tap-tooltip";
import { PLAIN_CLASS_NAME } from "./query-facet-locked.constants";

import type { ReactNode } from "react";

// 🔖 Type

/** A locked facet's face and the reason it is locked. */
export interface QueryFacetLockedProperties {
  className?: string | undefined;
  icon?: ReactNode;
  iconOnly?: boolean | undefined;
  label: string;
  reason: string;
}

// 🧩 Component

/**
 * Renders a facet as a button that opens nothing, a tooltip saying why it is locked.
 */
export function QueryFacetLocked(
  properties: Readonly<QueryFacetLockedProperties>,
): ReactNode {
  const { className, icon, iconOnly, label, reason } = properties;

  // 🪝 Hooks
  const reasonId = useId();
  const { onOpenChange, open, triggerHandlers } = useTapTooltip();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <ButtonGroup
      className={cn(QUERY_FACET_PARTS_CLASS_NAME, "max-w-full", className)}
      data-slot="query-facet"
      data-strip-item=""
      data-testid="query-facet-locked"
    >
      <div
        className="contents"
        data-facet-part=""
        data-slot="query-facet-part"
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
                iconOnly={iconOnly}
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
      </div>
      <span
        id={reasonId}
        hidden
      >
        {reason}
      </span>
    </ButtonGroup>
  );
}
