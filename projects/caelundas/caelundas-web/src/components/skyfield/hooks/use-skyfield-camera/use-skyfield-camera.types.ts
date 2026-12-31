import type { CalendarSymbols } from "../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldShape } from "../../components/skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  SkyfieldFrame,
  SkyfieldView,
  SkyPoint,
  Viewport,
} from "../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldScene } from "../../components/skyfield-canvas/skyfield-canvas.types";
import type { SkyfieldTarget } from "../use-skyfield-target/use-skyfield-target.types";
import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldBodyDetail,
} from "../use-skyfield/skyfield.types";
import type {
  SkyfieldCommitted,
  SkyfieldOptions,
} from "../use-skyfield/use-skyfield.types";

// 🏷️ Types

/** Smoothly animated camera coordinates over the full sky dome. */
export interface SkyfieldCameraState {
  active: boolean;
  altitudeDegrees: number;
  longitudeDegrees: number;
  zoom: number;
}

/** What the canvas draws now. */
export interface SkyfieldDrawn {
  /** The CSS background behind the sky. */
  background: string;
  frame: SkyfieldFrame;
  options: SkyfieldOptions;
  scene: SkyfieldScene;
}

/** The link's camera pose, and what to follow. */
export interface SkyfieldLinkCamera extends SkyfieldCameraState {
  /** `skyfield.focus`, unread. */
  focus: string | undefined;
  /** The link's own zoom, when it writes one. */
  focusZoom: number | undefined;
}

/** Mutable animation state for camera, planets, and sidereal rotation. */
export interface SkyfieldMotionState {
  /** Aspects, eclipses and body events, once scanned. */
  almanac: SkyfieldAlmanacSnapshot | undefined;
  /** The plotted bodies of the sky, by slug. */
  bodyDetails: ReadonlyMap<string, SkyfieldBodyDetail>;
  camera: SkyfieldCameraState;
  currentBodies: Map<string, SkyPoint>;
  currentSidereal: number | undefined;
  /** The target to stay centered on, in the Skyfield layout. */
  focus: SkyfieldTarget | undefined;
  /** The link's own zoom, replacing the target's. */
  focusZoom: number | undefined;
  /** Where the target was framed last, to move with it. */
  followPose: SkyfieldCameraState | undefined;
  frameId: number;
  initialized: boolean;
  lockedRangeStartMs: number | undefined;
  options: SkyfieldOptions | undefined;
  /** A pan let go of the target until the link changes. */
  released: boolean;
  /** The sky being drawn. */
  sky: SkyfieldCommitted | undefined;
  symbols: CalendarSymbols;
  targetBodies: Map<string, SkyPoint>;
  targetCamera: SkyfieldCameraState;
  targetSidereal: number | undefined;
  /** Set while the view glides between layouts, or to a new backdrop. */
  transition: SkyfieldTransition | undefined;
  viewport: undefined | Viewport;
}

/** What the canvas last drew, which a pointer reads. */
export interface SkyfieldProjected {
  canvas: HTMLCanvasElement;
  view: SkyfieldView;
  wheelShapes: readonly SkyfieldShape[];
}

/** A glide from the last layout's view to wherever this one's stands. */
export interface SkyfieldTransition {
  from: SkyfieldFrame;
  /** From 0 to 1, before easing. */
  progress: number;
  startedAt: number | undefined;
  /** The turn at the last frame. */
  turnDegrees: number;
}

/** Inputs for the skyfield camera animator. */
export interface UseSkyfieldCameraProperties {
  options: SkyfieldOptions;
  sky: SkyfieldCommitted | undefined;
}

/** The camera publishes what it draws, and returns nothing. */
export type UseSkyfieldCameraResult = Record<string, never>;
