import { useSyncExternalStore } from "react";

import { useLayoutNames } from "../../../../../hooks/layout/use-layout-names/use-layout-names";
import {
  isWideViewport,
  subscribeToViewport,
} from "../calendar-viewport/calendar-viewport.utilities";

import { LAYOUTS, REDUCED_MOTION } from "./calendar-skeleton.constants";
import { isWideOnServer } from "./calendar-skeleton.utilities";
import { SkeletonToolbar } from "./components/skeleton-toolbar/skeleton-toolbar";
import { SkeletonBody } from "./skeleton-body";

import type { LayoutName } from "../../../../../hooks/layout/use-layout-params/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The layout it stands in for; the default layout when absent.
 */
export interface CalendarSkeletonProperties {
  className?: string;
  layout?: LayoutName | undefined;
}

// 🧩 Component

/**
 * Renders the shape of the layout the page opens on, shown while the events load.
 */
export function CalendarSkeleton(
  properties: Readonly<CalendarSkeletonProperties>,
): ReactNode {
  const { className, layout } = properties;

  // 🪝 Hooks
  // The skeleton is the pending component, so the build's shell page renders
  // it with no window to measure; it is drawn wide there, and settles on the
  // real width once it hydrates.
  const isWide = useSyncExternalStore(
    subscribeToViewport,
    isWideViewport,
    isWideOnServer,
  );

  const { getDefaultLayout } = useLayoutNames();

  // 🏗 Setup
  const shown = layout ?? getDefaultLayout(isWide);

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
        <SkeletonToolbar layout={shown} />
        <SkeletonBody layout={shown} />
      </div>
    </div>
  );
}
