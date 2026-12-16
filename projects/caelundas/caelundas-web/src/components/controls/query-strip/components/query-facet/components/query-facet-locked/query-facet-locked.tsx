import { useId, useState } from "react";

import {
  ButtonGroup,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@codebase/presentation";

import { QueryFacetButton } from "../query-facet-button/query-facet-button";

import type { ReactNode } from "react";

// 🔖 Type

/** A facet the layout sets, its symbol, label and the reason it is locked. */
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
  const { className, icon, label, reason } = properties;

  // 🪝 Hooks
  const [open, setOpen] = useState(false);
  const reasonId = useId();

  // 🏗 Setup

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
      <Tooltip
        onOpenChange={setOpen}
        open={open}
      >
        <TooltipTrigger
          render={
            <QueryFacetButton
              aria-describedby={reasonId}
              aria-disabled="true"
              className="cursor-default"
              icon={icon}
              label={label}
              onClick={() => {
                setOpen((current) => !current);
              }}
            />
          }
        />
        <TooltipContent role="tooltip">{reason}</TooltipContent>
      </Tooltip>
      <span
        className="sr-only"
        id={reasonId}
      >
        {reason}
      </span>
    </ButtonGroup>
  );
}
