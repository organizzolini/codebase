import { useHydrated } from "@tanstack/react-router";
import { useSyncExternalStore } from "react";

import { REDUCED_MOTION } from "./components/layout-skeleton/layout-skeleton.constants";
import { SkeletonBody } from "./components/skeleton-body/skeleton-body";
import { SkeletonToolbar } from "./components/skeleton-toolbar/skeleton-toolbar";
import { useLayoutNames } from "./hooks/use-index-parts/hooks/use-layout-names/use-layout-names";
import { useWideViewport } from "./hooks/use-index-parts/hooks/use-wide-viewport/use-wide-viewport";
import { useSkeletonWidth } from "./hooks/use-skeleton-width/use-skeleton-width";
import { LAYOUTS } from "./layouts-skeleton.constants";

import type { LayoutName } from "../query-bar/hooks/use-layout-parameters/layout-names.types";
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

  // 🏗 Setup
  const shown = (isHydrated ? layout : undefined) ?? getDefaultLayout(isWide);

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
        <SkeletonToolbar layout={shown} />
        <SkeletonBody layout={shown} />
      </div>
    </div>
  );
}
