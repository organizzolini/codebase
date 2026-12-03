import { useSyncExternalStore } from "react";

import {
  isWideViewport,
  subscribeToViewport,
} from "../events-calendar/components/calendar-window/calendar-viewport.utilities";
import { getDefaultLayout } from "../events-calendar/components/layout-names/layout-names.utilities";

import { LAYOUTS, REDUCED_MOTION } from "./calendar-skeleton.constants";
import { isWideOnServer } from "./calendar-skeleton.utilities";
import { SkeletonToolbar } from "./components/skeleton-toolbar/skeleton-toolbar";
import { SkeletonBody } from "./skeleton-body";

import type { LayoutName } from "../events-calendar/components/layout-names/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The view it stands in for; the default view when absent.
 */
export interface CalendarSkeletonProperties {
  className?: string;
  view?: LayoutName | undefined;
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
  // The skeleton is the pending component, so the build's shell page renders
  // it with no window to measure; it is drawn wide there, and settles on the
  // real width once it hydrates.
  const isWide = useSyncExternalStore(
    subscribeToViewport,
    isWideViewport,
    isWideOnServer,
  );

  // 🏗 Setup
  const shown = view ?? getDefaultLayout(isWide);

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
