import type { UseSkyfieldTargetLinksResult } from "../../../../hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links.types";
import type {
  SkyfieldBodyDetail,
  SkyfieldConstellationDetail,
} from "../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldGesturePreview } from "./hooks/use-skyfield-gesture-preview/use-skyfield-gesture-preview.types";
import type { UseSkyfieldPendingWriteResult } from "./hooks/use-skyfield-pending-write/use-skyfield-pending-write.types";
import type { PointerEvent, RefObject as ReferenceObject } from "react";

// 🏷️ Types

/** What the surface's handlers use from other hooks. */
export interface ExplorerTools {
  cancelPendingWrite: UseSkyfieldPendingWriteResult["cancelPendingWrite"];
  formatSkyfieldTarget: UseSkyfieldTargetLinksResult["formatSkyfieldTarget"];
  preview: SkyfieldGesturePreview;
  writePending: UseSkyfieldPendingWriteResult["writePending"];
}

/** A drag or scroll in progress, kept between events. */
export interface SkyfieldExplorerState {
  commitTimer: ReturnType<typeof setTimeout> | undefined;
  /** Whether the press closed an open menu or dialog. */
  dismissing: boolean;
  dragOrigin: null | {
    moved: boolean;
    pointerId: number;
    x: number;
    y: number;
  };
  /** The link's focus as last seen, to notice a change made elsewhere. */
  focus: string | undefined;
  /** Whether the unwritten gesture moved the view, not only zoomed it. */
  panned: boolean;
  pending: SkyfieldViewPosition;
}

/** One planetary aspect line hovered on the interactive skyfield. */
export interface SkyfieldHoveredAspect {
  actualAngleDegrees: number;
  aspectGlyph: string;
  aspectName: string;
  aspectSlug: string;
  bodyASlug: string;
  bodyBSlug: string;
  compoundSlug?: string | undefined;
  eventId?: string | undefined;
}

/** One star hovered on the interactive skyfield. */
export interface SkyfieldHoveredStar {
  colorIndex: number;
  constellationName?: string | undefined;
  declinationDegrees: number;
  hipparcosNumber: number;
  magnitude: number;
  name?: string | undefined;
  rightAscensionHours: number;
  screenX: number;
  screenY: number;
}

/** The constellation, star, aspect, or body currently under the pointer. */
export interface SkyfieldHoverTarget {
  aspect?: SkyfieldHoveredAspect | undefined;
  body?: SkyfieldBodyDetail | undefined;
  constellation?: SkyfieldConstellationDetail | undefined;
  star?: SkyfieldHoveredStar | undefined;
  x: number;
  y: number;
}

/** Coordinates updated during interactive panning and zooming. */
export interface SkyfieldViewPosition {
  bottomAltitudeDegrees: number;
  longitudeDegrees: number;
  verticalFieldOfViewDegrees: number;
}

/** Interactive drag state, hover target, pointer handlers, and surface ref. */
export interface UseSkyfieldExplorerResult {
  dragging: boolean;
  hovered: SkyfieldHoverTarget | undefined;
  onPointerCancel: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerLeave: () => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  surfaceRef: ReferenceObject<HTMLDivElement | null>;
}

/** Writes where a gesture ended to the link. */
export type WriteSkyfieldViewPosition = (
  position: Readonly<SkyfieldViewPosition>,
  panned: boolean,
) => void;
