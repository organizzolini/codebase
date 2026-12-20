import { useEffect, useSyncExternalStore } from "react";

import { useRangeDates } from "../../../../../layouts/hooks/use-range-navigation/hooks/use-range-dates/use-range-dates";
import { useRangeNavigation } from "../../../../../layouts/hooks/use-range-navigation/use-range-navigation";
import {
  advanceSkyfieldPlayback,
  getEmptySkyfieldPlayback,
  getSkyfieldPlayback,
  setSkyfieldPlaybackRange,
  subscribeSkyfieldPlayback,
} from "../../hooks/use-skyfield/hooks/use-skyfield-playback/skyfield-playback.utilities";

import { SkyfieldHoverCard } from "./components/skyfield-hover-card/skyfield-hover-card";
import { useSkyfieldExplorer } from "./hooks/use-skyfield-explorer/use-skyfield-explorer";
import {
  DEFAULT_SKYFIELD_ANCHOR,
  NOOP_NAVIGATION,
} from "./layout-skyfield.constants";

import type { ToolbarNavigation } from "../../../../../layouts/hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { DateRangeValue } from "../../../../../query-bar/components/filter-strip/components/calendar-date-picker/calendar-date-picker.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Properties for the interactive Skyfield layout. */
export interface LayoutSkyfieldProperties {
  anchor?: Date | undefined;
  className?: string;
  lastDay?: string | undefined;
  onNavigationChange?: ((navigation: ToolbarNavigation) => void) | undefined;
  onRangeChange?: ((range: DateRangeValue) => void) | undefined;
  timeZone?: string | undefined;
}

// 🧩 Component

/**
 * Renders the full-viewport interactive skyfield surface and drives range playback.
 */
export function LayoutSkyfield(
  properties: Readonly<LayoutSkyfieldProperties>,
): ReactNode {
  const {
    anchor = DEFAULT_SKYFIELD_ANCHOR,
    className,
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone = "UTC",
  } = properties;

  // 🪝 Hooks
  const { getRangeDates } = useRangeDates();
  useRangeNavigation({
    anchor,
    lastDay,
    maximumDays: Number.POSITIVE_INFINITY,
    onNavigationChange: onNavigationChange ?? NOOP_NAVIGATION,
    onRangeChange,
    timeZone,
  });
  const playback = useSyncExternalStore(
    subscribeSkyfieldPlayback,
    getSkyfieldPlayback,
    getEmptySkyfieldPlayback,
  );
  const {
    dragging,
    hovered,
    onPointerCancel,
    onPointerDown,
    onPointerLeave,
    onPointerMove,
    onPointerUp,
    surfaceRef: surfaceReference,
  } = useSkyfieldExplorer();

  // 🏗 Setup
  const { first, last } = getRangeDates(
    anchor,
    lastDay,
    Number.POSITIVE_INFINITY,
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    setSkyfieldPlaybackRange(
      Date.parse(`${first}T00:00:00.000Z`),
      Date.parse(`${last}T23:59:59.000Z`),
    );
  }, [first, last]);

  useEffect(() => {
    let frameId = 0;

    if (playback.playing) {
      let previous = performance.now();
      const tick = (now: number): void => {
        const deltaSeconds = Math.min(
          0.1,
          Math.max(0.001, (now - previous) / 1000),
        );

        previous = now;
        advanceSkyfieldPlayback(deltaSeconds);
        frameId = requestAnimationFrame(tick);
      };

      frameId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [playback.playing]);

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-skyfield"
    >
      <div
        ref={surfaceReference}
        aria-label="Interactive skyfield"
        className={`relative size-full touch-none select-none ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
        data-testid="skyfield-explorer-surface"
        onPointerCancel={onPointerCancel}
        onPointerDown={onPointerDown}
        onPointerLeave={onPointerLeave}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      />
      {hovered === undefined ? null : (
        <SkyfieldHoverCard
          aspect={hovered.aspect}
          body={hovered.body}
          constellation={hovered.constellation}
          star={hovered.star}
          timeMs={playback.currentTimeMs}
          timeZone={timeZone}
          x={hovered.x}
          y={hovered.y}
        />
      )}
    </div>
  );
}
