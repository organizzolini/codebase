import { useEffect, useMemo } from "react";

import {
  addCalendarDays,
  formatCalendarDate,
  parseCalendarDate,
} from "../../../layouts/hooks/use-calendar-days/calendar-days.utilities";

import { SkyfieldHoverCard } from "./components/skyfield-hover-card/skyfield-hover-card";
import { useSkyfieldExplorer } from "./hooks/use-skyfield-explorer/use-skyfield-explorer";

import type { ToolbarNavigation } from "../../../layouts/hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { ReactNode } from "react";

// 🔖 Type

/** Properties for the interactive Skyfield layout. */
export interface LayoutSkyfieldProperties {
  anchor?: Date | undefined;
  className?: string;
  onDateChange?: ((date: Date) => void) | undefined;
  onNavigationChange?: ((navigation: ToolbarNavigation) => void) | undefined;
  timeZone?: string | undefined;
}

// 🧩 Component

/**
 * Renders the full-viewport interactive skyfield surface for dragging, scrolling, hovering, and zooming.
 */
export function LayoutSkyfield(
  properties: Readonly<LayoutSkyfieldProperties>,
): ReactNode {
  const { anchor, className, onDateChange, onNavigationChange, timeZone } =
    properties;

  // 🪝 Hooks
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
  const navigation = useMemo<ToolbarNavigation | undefined>(() => {
    const ready = anchor !== undefined && timeZone !== undefined;

    return ready
      ? {
          next: () => {
            onDateChange?.(
              parseCalendarDate(
                addCalendarDays(anchor.toISOString().slice(0, 10), 1),
                anchor,
              ),
            );
          },
          prev: () => {
            onDateChange?.(
              parseCalendarDate(
                addCalendarDays(anchor.toISOString().slice(0, 10), -1),
                anchor,
              ),
            );
          },
          title: anchor.toISOString().slice(0, 10),
          today: () => {
            onDateChange?.(
              parseCalendarDate(
                formatCalendarDate(new Date(), timeZone),
                anchor,
              ),
            );
          },
        }
      : undefined;
  }, [anchor, onDateChange, timeZone]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (navigation !== undefined) {
      onNavigationChange?.(navigation);
    }
  }, [navigation, onNavigationChange]);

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
          body={hovered.body}
          constellation={hovered.constellation}
          star={hovered.star}
          x={hovered.x}
          y={hovered.y}
        />
      )}
    </div>
  );
}
