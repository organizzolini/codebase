import { useId, useRef as useReference, useState } from "react";

import {
  ButtonGroup,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@codebase/presentation";

import { QueryFacetButton } from "../../../../../query-facet-button/query-facet-button";
import { QUERY_FACET_PARTS_CLASS_NAME } from "../../../../query-strip.constants";

import { PLAIN_CLASS_NAME } from "./query-facet-locked.constants";

import type { PointerEvent, ReactNode } from "react";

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
  const [open, setOpen] = useState(false);
  const reasonId = useId();
  // Whether the tooltip was open when a touch began; a tap toggles from that.
  const openBeforeTouch = useReference<boolean | null>(null);

  // 🏗 Setup

  // 💪 Handlers
  // Hover, focus, Escape and a tap elsewhere are the tooltip's own; only a tap needs this, as touch opens nothing.
  const startPress = (event: PointerEvent<HTMLButtonElement>): void => {
    openBeforeTouch.current = event.pointerType === "mouse" ? null : open;
  };
  const endPress = (): void => {
    if (openBeforeTouch.current !== null) {
      setOpen(!openBeforeTouch.current);
      openBeforeTouch.current = null;
    }
  };
  // A touch that scrolls or never clicks must not turn a later keyboard click into a tap.
  const forgetPress = (): void => {
    openBeforeTouch.current = null;
  };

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
          onOpenChange={setOpen}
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
                onClick={endPress}
                onKeyDown={forgetPress}
                onPointerCancel={forgetPress}
                onPointerDown={startPress}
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
