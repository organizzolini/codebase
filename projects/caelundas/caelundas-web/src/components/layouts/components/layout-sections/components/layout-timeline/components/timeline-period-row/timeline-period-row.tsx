import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useGanttNavigation } from "@codebase/presentation";

import { useTimelinePeriods } from "./hooks/use-timeline-periods/use-timeline-periods";

import type { TimelineScale } from "../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The timeline's scale and zone.
 */
export interface TimelinePeriodRowProperties {
  className?: string;
  scale: TimelineScale;
  timeZone: string;
}

// 🧩 Component

/**
 * The month above a timeline's weeks, or the year and its halves above its quarters, in the Gantt's own header.
 */
export function TimelinePeriodRow(
  properties: Readonly<TimelinePeriodRowProperties>,
): ReactNode {
  const { className, scale, timeZone } = properties;

  // 🪝 Hooks
  const marker = useRef<HTMLDivElement>(null);
  const [header, setHeader] = useState<Element | null>(null);
  const { visibleRange } = useGanttNavigation();
  const { rows } = useTimelinePeriods({
    range: visibleRange,
    scale,
    timeZone,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // The Gantt draws a new header for each scale, so it is found again then.
  useLayoutEffect(() => {
    setHeader(
      marker.current
        ?.closest("[data-slot=gantt]")
        ?.querySelector("[data-slot=gantt-timeline-header]") ?? null,
    );
  }, [scale]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={marker}
      className={className}
      data-testid="timeline-period-row"
      hidden
    >
      {header === null || rows.length === 0
        ? null
        : createPortal(
            // A press falls through to the header, which pans and opens the dates' menu.
            <div className="text-muted-foreground pointer-events-none order-first">
              {rows.map((periods) => (
                <div
                  key={periods[0]?.label}
                  className="grid h-8 border-b"
                  data-slot="timeline-periods"
                  style={{
                    // Tracks, as padding would skew a flex item's share.
                    gridTemplateColumns: periods
                      .map(({ length }) => `minmax(0, ${String(length)}fr)`)
                      .join(" "),
                  }}
                >
                  {periods.map(({ label }) => (
                    <div
                      key={label}
                      className="flex min-w-0 items-center border-e ps-3 pe-2 last:border-e-0"
                    >
                      {/* Named as the row beneath's are, for the same look; it stays in view while its period does. */}
                      <span
                        className="sticky start-3 max-w-full truncate"
                        data-slot="gantt-axis-group-label"
                      >
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>,
            header,
          )}
    </div>
  );
}
