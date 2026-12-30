import { Skeleton } from "@codebase/presentation";

import { useListKeys } from "../../hooks/use-list-keys/use-list-keys";
import { REDUCED_MOTION } from "../layout-skeleton/layout-skeleton.constants";

import {
  INDENT_REM,
  SCALE_COUNT,
  SCALE_HEADERS,
  TIMELINE_ROWS,
} from "./layout-timeline-skeleton.constants";

import type { TimelineScale } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The classes that lay out the stand-in.
 */
export interface LayoutTimelineSkeletonProperties {
  className?: string;
  /**
   * The timeline's scale, whose header it draws; a month when absent.
   */
  scale?: TimelineScale | undefined;
}

// 🧩 Component

/**
 * Draws the timeline's list of groups with their counts beside a time scale and a bar on each row.
 */
export function LayoutTimelineSkeleton(
  properties: Readonly<LayoutTimelineSkeletonProperties>,
): ReactNode {
  const {
    className = `flex min-h-0 flex-1 overflow-hidden border-t ${REDUCED_MOTION}`,
    scale = "month",
  } = properties;

  // 🪝 Hooks
  const { keys: rowKeys } = useListKeys("row", TIMELINE_ROWS.length);
  const { keys: scaleKeys } = useListKeys("day", SCALE_COUNT);

  // 🏗 Setup
  const header = SCALE_HEADERS[scale];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-timeline-skeleton"
    >
      <div className="w-40 shrink-0 border-e sm:w-80">
        <div
          className={`flex ${header.height} items-start justify-between border-b px-2 pt-2`}
        >
          <Skeleton className="h-4 w-14" />
          <Skeleton className="h-4 w-10" />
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
          className={`flex ${header.height} flex-col justify-between border-b px-2 py-2`}
          data-testid="layout-timeline-skeleton-header"
        >
          {header.periods.map((width) => (
            <Skeleton
              key={width}
              className={`h-4 ${width}`}
            />
          ))}
          <div className="flex gap-4 overflow-hidden">
            {scaleKeys.map((key) => (
              <Skeleton
                key={key}
                className="h-4 w-12 shrink-0"
              />
            ))}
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
