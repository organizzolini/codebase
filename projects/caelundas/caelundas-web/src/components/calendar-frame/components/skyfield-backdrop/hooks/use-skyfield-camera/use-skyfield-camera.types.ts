import type { CalendarSymbols } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.types";
import type { SkyfieldShape } from "../../components/skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type { computeBackdropView } from "../../components/skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.utilities";
import type {
  SkyfieldFrame,
  SkyfieldView,
  SkyPoint,
  Viewport,
} from "../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldScene,
  SkyfieldStyle,
} from "../../components/skyfield-canvas/skyfield-canvas.types";
import type { SkyfieldTarget } from "../use-skyfield-target/use-skyfield-target.types";
import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldBodyDetail,
} from "../use-skyfield/skyfield.types";
import type { SkyfieldCommitted } from "../use-skyfield/use-skyfield.types";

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
  /** Whether the sky turns by itself. */
  drift: boolean;
  frame: SkyfieldFrame;
  scene: SkyfieldScene;
  style: SkyfieldStyle;
  /** The window's own frame, in the zoomed-out tuning view. */
  tuned?: SkyfieldFrame | undefined;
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
  /** A pan let go of the target until the link changes. */
  released: boolean;
  /** The sky being drawn. */
  sky: SkyfieldCommitted | undefined;
  style: SkyfieldMotionStyle | undefined;
  symbols: CalendarSymbols;
  targetBodies: Map<string, SkyPoint>;
  targetCamera: SkyfieldCameraState;
  targetSidereal: number | undefined;
  viewport: undefined | Viewport;
}

/** The sky's look, with the backdrop's ground and camera. */
export interface SkyfieldMotionStyle extends SkyfieldStyle {
  /** Where the backdrop's camera looks, but for the turn. */
  backdrop: Omit<Parameters<typeof computeBackdropView>[0], "siderealDegrees">;
  /** The CSS gradient behind the sky. */
  gradient: string;
}

/** What the canvas last drew, which a pointer reads. */
export interface SkyfieldProjected {
  canvas: HTMLCanvasElement;
  view: SkyfieldView;
  wheelShapes: readonly SkyfieldShape[];
}

/** Inputs for the skyfield camera animator. */
export interface UseSkyfieldCameraProperties {
  sky: SkyfieldCommitted | undefined;
}

/** The camera publishes what it draws, and returns nothing. */
export type UseSkyfieldCameraResult = Record<string, never>;
