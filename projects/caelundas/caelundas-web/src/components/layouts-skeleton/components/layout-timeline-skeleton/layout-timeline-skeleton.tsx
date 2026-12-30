import { useLayoutEffect, useRef as useReference } from "react";

import { Skeleton } from "@codebase/presentation";

import { useListKeys } from "../../hooks/use-list-keys/use-list-keys";
import { REDUCED_MOTION } from "../layout-skeleton/layout-skeleton.constants";

import { useTimelineAxis } from "./hooks/use-timeline-axis/use-timeline-axis";
import {
  HEADER_PILL_CLASS_NAME,
  INDENT_REM,
  TIMELINE_ROWS,
} from "./layout-timeline-skeleton.constants";

import type { SkeletonDays } from "../../layouts-skeleton.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The days the timeline covers.
 */
export interface LayoutTimelineSkeletonProperties {
  className?: string;
  days: SkeletonDays;
}

// 🧩 Component

/**
 * Draws the timeline's dates over a list of groups with their counts, a bar beside each.
 */
export function LayoutTimelineSkeleton(
  properties: Readonly<LayoutTimelineSkeletonProperties>,
): ReactNode {
  const {
    className = `flex min-h-0 flex-1 overflow-hidden border-t ${REDUCED_MOTION}`,
    days,
  } = properties;

  // 🪝 Hooks
  const { keys: rowKeys } = useListKeys("row", TIMELINE_ROWS.length);
  const { center, headings, units, width: axisWidth } = useTimelineAxis(days);
  const axisReference = useReference<HTMLDivElement>(null);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // Before paint, on the day the Gantt centers.
  useLayoutEffect(() => {
    const { current } = axisReference;

    if (current !== null) {
      current.scrollLeft =
        center * current.scrollWidth - current.clientWidth / 2;
    }
  }, [axisReference, axisWidth, center]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-timeline-skeleton"
    >
      <div className="w-58 shrink-0 border-e sm:w-74">
        <div
          className="flex items-start justify-between border-b py-1 ps-9 pe-4 text-xs"
          style={{ height: `${String((headings.length + 1) * 2)}rem` }}
        >
          <span className={HEADER_PILL_CLASS_NAME}>Groups</span>
          <span className={HEADER_PILL_CLASS_NAME}>Events</span>
        </div>
        {TIMELINE_ROWS.map(({ depth, width }, index) => (
          <div
            key={rowKeys[index]}
            className="flex h-11 items-center justify-between gap-2 border-b px-2"
            data-testid="layout-timeline-skeleton-group"
          >
            <Skeleton
              className={`h-7 ${width}`}
              style={{ marginLeft: `${String(depth * INDENT_REM)}rem` }}
            />
            <Skeleton className="h-4 w-8 shrink-0" />
          </div>
        ))}
      </div>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div
          ref={axisReference}
          className="overflow-hidden text-xs"
          data-testid="layout-timeline-skeleton-axis"
        >
          <div style={{ minWidth: axisWidth }}>
            {headings.map((heading) => (
              <div
                key={heading[0]?.key}
                className="flex h-8 border-b"
                data-testid="layout-timeline-skeleton-heading"
              >
                {heading.map(({ key, label, span }) => (
                  <div
                    key={key}
                    className="flex min-w-0 items-center border-e px-3 last:border-e-0"
                    style={{ flex: `${String(span)} 0 0px` }}
                  >
                    {label === undefined ? (
                      <Skeleton className="h-5 w-24" />
                    ) : (
                      <span
                        className={`${HEADER_PILL_CLASS_NAME} sticky start-3 max-w-full truncate`}
                      >
                        {label}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ))}
            <div className="flex h-8 border-b">
              {units.map(({ isToday, key, label, span }) => (
                <div
                  key={key}
                  className="flex min-w-0 border-e px-0.5 py-1 last:border-e-0"
                  style={{ flex: `${String(span)} 0 0px` }}
                >
                  {label === undefined ? (
                    <Skeleton className="h-full w-full" />
                  ) : (
                    <span
                      className={`${HEADER_PILL_CLASS_NAME} data-today:text-primary flex w-full items-center justify-center truncate data-today:font-medium`}
                      data-today={isToday || undefined}
                    >
                      {label}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        {TIMELINE_ROWS.map(({ bar }, index) => (
          <div
            key={rowKeys[index]}
            className="flex h-11 items-center border-b"
            data-testid="layout-timeline-skeleton-row"
          >
            <Skeleton className={`h-7 ${bar}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
