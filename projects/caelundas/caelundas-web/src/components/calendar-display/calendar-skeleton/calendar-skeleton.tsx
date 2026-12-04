import { useSyncExternalStore } from "react";

import { useServerViewport } from "../../../hooks/calendar/use-server-viewport/use-server-viewport";
import { getDefaultCalendarView } from "../events-calendar/components/calendar-views/calendar-views.utilities";
import {
  isWideViewport,
  subscribeToViewport,
} from "../events-calendar/components/calendar-window/calendar-viewport.utilities";

import { LAYOUTS, REDUCED_MOTION } from "./calendar-skeleton.constants";
import { SkeletonToolbar } from "./components/skeleton-toolbar/skeleton-toolbar";
import { SkeletonBody } from "./skeleton-body";

import type { CalendarViewName } from "../events-calendar/components/calendar-views/calendar-views.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The view it stands in for; the default view when absent.
 */
export interface CalendarSkeletonProperties {
  className?: string;
  view?: CalendarViewName | undefined;
}

// 🧩 Component

/**
 * Renders the shape of the view the page opens on, shown while the events load.
 */
export function CalendarSkeleton(
  properties: Readonly<CalendarSkeletonProperties>,
): ReactNode {
  const { className, view } = properties;

  // 🪝 Hooks
  const { isWideOnServer } = useServerViewport();
  // The skeleton is the pending component, so the build's shell page renders
  // it with no window to measure; it is drawn wide there, and settles on the
  // real width once it hydrates.
  const isWide = useSyncExternalStore(
    subscribeToViewport,
    isWideViewport,
    isWideOnServer,
  );

  // 🏗 Setup
  const shown = view ?? getDefaultCalendarView(isWide);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-skeleton"
    >
      <div
        aria-busy="true"
        aria-label="Loading events"
        className={`flex h-dvh flex-col overflow-hidden ${REDUCED_MOTION}`}
        data-layout={LAYOUTS[shown]}
        data-view={shown}
        role="status"
      >
        <span className="sr-only">Loading events</span>
        <SkeletonToolbar view={shown} />
        <SkeletonBody view={shown} />
      </div>
    </div>
  );
}
