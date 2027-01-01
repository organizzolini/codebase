import { useHydrated } from "@tanstack/react-router";
import { useSyncExternalStore } from "react";

import { REDUCED_MOTION } from "./components/layout-skeleton/layout-skeleton.constants";
import { SkeletonBody } from "./components/skeleton-body/skeleton-body";
import { SkeletonToolbar } from "./components/skeleton-toolbar/skeleton-toolbar";
import { useLayoutNames } from "./hooks/use-index-parts/hooks/use-layout-names/use-layout-names";
import { useWideViewport } from "./hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport";
import { useSkeletonDays } from "./hooks/use-skeleton-days/use-skeleton-days";
import { useSkeletonWidth } from "./hooks/use-skeleton-width/use-skeleton-width";
import { LAYOUTS } from "./layouts-skeleton.constants";

import type { LayoutName } from "../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { QueryFilterRule } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * What the link says of the page the skeleton stands in for.
 */
export interface LayoutsSkeletonProperties {
  className?: string;
  /**
   * Whether the link floats the query bar at the bottom, so no toolbar is above.
   */
  isCompact?: boolean;
  /**
   * The layout it stands in for; the default layout when absent.
   */
  layout?: LayoutName | undefined;
  /**
   * The link's filter, whose date rule names the days written; today's when absent.
   */
  rules?: readonly QueryFilterRule[] | undefined;
}

// 🧩 Component

/**
 * Renders the shape of the layout the page opens on, shown while the events load, with the dates the link already names.
 */
export function LayoutsSkeleton(
  properties: Readonly<LayoutsSkeletonProperties>,
): ReactNode {
  const { className, isCompact = false, layout, rules } = properties;

  // 🪝 Hooks
  const { isWideViewport, subscribeToViewport } = useWideViewport();
  const { isWideOnServer } = useSkeletonWidth();
  // The skeleton is the pending component, so the build's shell page renders
  // it with no window or link to read: the wide default layout. The real
  // width and the link's layout wait until that shell has hydrated.
  const isWide = useSyncExternalStore(
    subscribeToViewport,
    isWideViewport,
    isWideOnServer,
  );
  const isHydrated = useHydrated();

  const { getDefaultLayout } = useLayoutNames();

  const hasToolbar = !(isHydrated && isCompact);
  const shown = (isHydrated ? layout : undefined) ?? getDefaultLayout(isWide);
  // The build's day is not the reader's, so dates wait for the shell too.
  const days = useSkeletonDays({ isHydrated, layout: shown, rules });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layouts-skeleton"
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
        {hasToolbar ? <SkeletonToolbar layout={shown} /> : null}
        <SkeletonBody
          days={days}
          layout={shown}
        />
        {/* As much room as the floating bar leaves itself. */}
        {hasToolbar ? null : <div className="hidden h-28 shrink-0 md:block" />}
      </div>
    </div>
  );
}
