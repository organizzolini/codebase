import { useSyncExternalStore } from "react";

import { useCalendarViewport } from "../../../../../hooks/layouts/use-calendar-viewport/use-calendar-viewport";
import { useLayoutNames } from "../../../../../hooks/layouts/use-layout-names/use-layout-names";
import { useSkeletonWidth } from "../../../../../hooks/layouts/use-skeleton-width/use-skeleton-width";
import { REDUCED_MOTION } from "../../../../layout-states/layout-skeleton/layout-skeleton.constants";

import { SkeletonToolbar } from "./components/skeleton-toolbar/skeleton-toolbar";
import { LAYOUTS } from "./layouts-skeleton.constants";
import { SkeletonBody } from "./skeleton-body";

import type { LayoutName } from "../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The layout it stands in for; the default layout when absent.
 */
export interface LayoutsSkeletonProperties {
  className?: string;
  layout?: LayoutName | undefined;
}

// 🧩 Component

/**
 * Renders the shape of the layout the page opens on, shown while the events load.
 */
export function LayoutsSkeleton(
  properties: Readonly<LayoutsSkeletonProperties>,
): ReactNode {
  const { className, layout } = properties;

  // 🪝 Hooks
  const { isWideViewport, subscribeToViewport } = useCalendarViewport();
  const { isWideOnServer } = useSkeletonWidth();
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
