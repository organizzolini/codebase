import { useEffect, useSyncExternalStore } from "react";

import { useRangeDates } from "../../../layouts/hooks/use-range-navigation/hooks/use-range-dates/use-range-dates";
import { useRangeNavigation } from "../../../layouts/hooks/use-range-navigation/use-range-navigation";
import { useSkyfieldStore } from "../../hooks/use-skyfield-store/use-skyfield-store";

import { SkyfieldHoverCard } from "./components/skyfield-hover-card/skyfield-hover-card";
import { useSkyfieldHitIndex } from "./hooks/use-skyfield-explorer/hooks/use-skyfield-hit-index/use-skyfield-hit-index";
import { useSkyfieldPlayback } from "./hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";
import { useSkyfieldExplorer } from "./hooks/use-skyfield-explorer/use-skyfield-explorer";
import { useSkyfieldRangePlayback } from "./hooks/use-skyfield-range-playback/use-skyfield-range-playback";
import {
  DEFAULT_SKYFIELD_ANCHOR,
  NOOP_NAVIGATION,
} from "./layout-skyfield.constants";

import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";
import type { DateRangeNavigation } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** Properties for the interactive Skyfield layout. */
export interface LayoutSkyfieldProperties {
  anchor?: Date | undefined;
  className?: string;
  /** Covers a phone's whole screen, as the sky behind it does. */
  compact?: boolean;
  events?: readonly CalendarEventRecord[] | undefined;
  lastDay?: string | undefined;
  onNavigationChange?: ((navigation: DateRangeNavigation) => void) | undefined;
  onRangeChange?: ((range: { from: string; to: string }) => void) | undefined;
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
    compact = false,
    events = [],
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone = "UTC",
  } = properties;

  // 🪝 Hooks
  const { publishSkyfieldEvents } = useSkyfieldStore();
  const {
    getEmptySkyfieldPlayback,
    getSkyfieldPlayback,
    subscribeSkyfieldPlayback,
  } = useSkyfieldPlayback();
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
  // Called here, not by the hover: its call stacks are at the depth limit.
  const { readHit } = useSkyfieldHitIndex();
  const {
    dragging,
    hovered,
    onPointerCancel,
    onPointerDown,
    onPointerLeave,
    onPointerMove,
    onPointerUp,
    surfaceRef: surfaceReference,
  } = useSkyfieldExplorer(readHit);

  // 🏗 Setup
  const { first, last } = getRangeDates(
    anchor,
    lastDay,
    Number.POSITIVE_INFINITY,
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    publishSkyfieldEvents(events);
  }, [events, publishSkyfieldEvents]);

  useSkyfieldRangePlayback({ first, last, playing: playback.playing });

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
        className={`${compact ? "fixed inset-0" : "relative size-full"} touch-none select-none ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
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
