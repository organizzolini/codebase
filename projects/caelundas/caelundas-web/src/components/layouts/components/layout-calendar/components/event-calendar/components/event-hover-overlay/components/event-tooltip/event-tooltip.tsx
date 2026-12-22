import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@codebase/presentation";

import { useTapTooltip } from "../../../../../../../../../query-bar/components/query-strip/components/query-strip-facet/components/query-facet-locked/hooks/use-tap-tooltip/use-tap-tooltip";
import { EventCard } from "../../../../../../../event-card/event-card";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The event and the trigger content its tooltip opens over.
 */
export interface EventTooltipProperties {
  children?: ReactNode;
  className?: string;
  event: CalendarEventRecord;
  /**
   * What the tooltip says in place of the event's own name and description,
   * for a marker that stands for several events.
   */
  label?: undefined | { details?: string; name: string };
}

// 🧩 Component

/**
 * Wraps an event's glyphs in a tooltip a hover or a tap opens, showing its name in English and its tags as pills.
 */
export function EventTooltip(
  properties: Readonly<EventTooltipProperties>,
): ReactNode {
  const { children, className, event, label } = properties;

  // 🪝 Hooks
  const { onOpenChange, open, triggerHandlers } = useTapTooltip();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-tooltip"
    >
      <Tooltip
        onOpenChange={onOpenChange}
        open={open}
        trackCursorAxis="both"
      >
        <TooltipTrigger
          {...triggerHandlers}
          closeDelay={0}
          delay={100}
          render={
            <span className="block min-w-0 truncate before:absolute before:inset-0 before:content-['']" />
          }
        >
          {children}
        </TooltipTrigger>
        <TooltipContent
          className="bg-popover text-popover-foreground border-border flex-col items-start gap-0.5 border shadow-md [&>div:last-child]:hidden"
          sideOffset={12}
        >
          <EventCard
            className="flex flex-col items-start gap-0.5"
            event={event}
            label={label}
          />
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
