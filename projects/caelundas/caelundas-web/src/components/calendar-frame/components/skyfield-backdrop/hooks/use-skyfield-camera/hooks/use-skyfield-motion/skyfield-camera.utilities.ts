import {
  getSkyfieldPlaybackBracket,
  getSkyfieldPlaybackClockMs,
} from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/skyfield-playback.utilities";
import {
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
} from "../../../use-skyfield/skyfield.constants";

import type { SkyfieldInput } from "../../../../../../../../graphql/generated/operations";
import type { SkyPoint } from "../../../../components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldSceneBody,
  SkyfieldStyle,
} from "../../../../components/skyfield-canvas/skyfield-canvas.types";
import type { SkyfieldBodyDetail } from "../../../use-skyfield/skyfield.types";
import type { SkyfieldCommitted } from "../../../use-skyfield/use-skyfield.types";
import type {
  SkyfieldMotionState,
  SkyfieldMotionStyle,
} from "../../use-skyfield-camera.types";

// 🌎 Public Functions

/** The plotted bodies where they now stand. */
export function listDrawnBodies(
  motion: Readonly<SkyfieldMotionState>,
): SkyfieldSceneBody[] {
  const bodies: SkyfieldSceneBody[] = [];

  for (const [slug, point] of motion.currentBodies) {
    const detail = motion.bodyDetails.get(slug);

    if (detail !== undefined) {
      const { color, name, radius } = detail;

      bodies.push({ color, name, point, radius, slug });
    }
  }

  return bodies;
}

/** Where each plotted body stands, by slug. */
export function readBodyTargets(
  bodies: readonly SkyfieldBodyDetail[],
): Map<string, SkyPoint> {
  const map = new Map<string, SkyPoint>();

  for (const body of bodies) {
    map.set(body.slug, [body.rightAscensionHours, body.declinationDegrees]);
  }

  return map;
}

/** What the motion has to draw: null while a left sky holds its last drawing. */
export function readDrawable(motion: Readonly<SkyfieldMotionState>):
  | null
  | undefined
  | {
      sky: SkyfieldCommitted;
      style: SkyfieldMotionStyle;
      viewport: NonNullable<SkyfieldMotionState["viewport"]>;
    } {
  const { sky, style, viewport } = motion;

  if (sky?.input.fullDome === true && !motion.initialized) {
    return null;
  }

  return sky && style && viewport ? { sky, style, viewport } : undefined;
}

/** Clears active animation state when leaving the Skyfield layout. */
export function resetMotionState(motion: SkyfieldMotionState): void {
  cancelAnimationFrame(motion.frameId);
  motion.frameId = 0;
  motion.initialized = false;
  motion.lockedRangeStartMs = undefined;
  motion.currentBodies.clear();
  motion.targetBodies.clear();
  motion.currentSidereal = undefined;
  motion.targetSidereal = undefined;
}

/** Samples linearly interpolated body positions between two playback keyframes. */
export function sampleAndApplyPlaybackFrame(
  motion: SkyfieldMotionState,
): boolean {
  const clockMs = getSkyfieldPlaybackClockMs();
  const bracket = getSkyfieldPlaybackBracket(clockMs);

  if (motion.sky?.input.fullDome !== true || bracket === undefined) {
    return false;
  }

  const interpolated = interpolateBracketBodies(bracket, clockMs);

  motion.currentBodies = interpolated;
  motion.targetBodies = interpolated;

  return true;
}

/** Whether the sky dome's sidereal orientation should stay locked across incoming skies. */
export function shouldLockSidereal(
  motion: Readonly<SkyfieldMotionState>,
  playback: Readonly<{
    currentTimeMs: number;
    playing: boolean;
    rangeStartMs: number;
  }>,
): boolean {
  return (
    motion.initialized &&
    playback.rangeStartMs > 0 &&
    (playback.playing ||
      playback.currentTimeMs > playback.rangeStartMs ||
      motion.lockedRangeStartMs === playback.rangeStartMs)
  );
}

/** How the sky looks, from the input that asked for it. */
export function toSkyfieldStyle(input: SkyfieldInput): SkyfieldMotionStyle {
  return {
    ...toBackdropGround(input),
    ...toBoundaryStyle(input),
    ...toEclipticStyle(input),
    lineColor: input.lineColor ?? DEFAULT_OPTIONS.lineColor,
    lineOpacity: input.lineOpacity ?? DEFAULT_OPTIONS.lineOpacity,
    lines: input.lines ?? DEFAULT_OPTIONS.lines,
    lineWidth: input.lineWidth ?? DEFAULT_OPTIONS.lineWidth,
    mapBoundary: input.fullDome === true,
    signPie: input.signPie === true,
    starScale: input.starScale ?? DEFAULT_OPTIONS.starScale,
    tuning: input.debug === true && input.fullDome !== true,
  };
}

/** The tuning view's ground: a square as wide as the window's lesser side. */
export function toTuningGround(
  gradient: string,
  { height, width }: Readonly<{ height: number; width: number }>,
): string {
  const side = `${String(Math.min(width, height))}px`;

  return `${gradient} center / ${side} ${side} no-repeat`;
}

/** Turns the sky toward a newly arrived sky's sidereal angle, unless playback holds the dome's orientation. */
export function updateTargetSidereal(
  siderealDegrees: number,
  motion: SkyfieldMotionState,
  playback: Parameters<typeof shouldLockSidereal>[1],
): void {
  if (shouldLockSidereal(motion, playback)) {
    return;
  }

  motion.lockedRangeStartMs = playback.rangeStartMs;
  motion.targetSidereal = siderealDegrees;
}

// 🔏 Private Functions

/** Linearly interpolates each body's `(RA, Dec)` between two keyframes. */
function interpolateBracketBodies(
  bracket: Readonly<{
    after: {
      bodies: readonly {
        declinationDegrees: number;
        rightAscensionHours: number;
        slug: string;
      }[];
      timeMs: number;
    };
    before: {
      bodies: readonly {
        declinationDegrees: number;
        rightAscensionHours: number;
        slug: string;
      }[];
      timeMs: number;
    };
  }>,
  clockMs: number,
): Map<string, SkyPoint> {
  const span = bracket.after.timeMs - bracket.before.timeMs;
  const fraction =
    span <= 0
      ? 0
      : Math.min(1, Math.max(0, (clockMs - bracket.before.timeMs) / span));
  const afterBySlug = new Map<
    string,
    { declinationDegrees: number; rightAscensionHours: number; slug: string }
  >();

  for (const body of bracket.after.bodies) {
    afterBySlug.set(body.slug, body);
  }
  const result = new Map<string, SkyPoint>();

  for (const start of bracket.before.bodies) {
    const end = afterBySlug.get(start.slug) ?? start;
    const deltaRightAscension =
      ((((end.rightAscensionHours - start.rightAscensionHours + 36) % 24) +
        24) %
        24) -
      12;
    const rightAscension =
      start.rightAscensionHours + deltaRightAscension * fraction;
    const declination =
      start.declinationDegrees +
      (end.declinationDegrees - start.declinationDegrees) * fraction;
    result.set(start.slug, [rightAscension, declination]);
  }

  return result;
}

/** The backdrop's gradient and where its camera looks. */
function toBackdropGround(
  input: SkyfieldInput,
): Pick<SkyfieldMotionStyle, "backdrop" | "gradient"> {
  const top = input.backgroundTopColor ?? DEFAULT_OPTIONS.backgroundTopColor;
  const bottom =
    input.backgroundBottomColor ?? DEFAULT_OPTIONS.backgroundBottomColor;

  return {
    backdrop: {
      bottomAltitudeDegrees:
        input.bottomAltitudeDegrees ?? DEFAULT_OPTIONS.bottomAltitudeDegrees,
      latitudeDegrees:
        input.latitudeDegrees ?? DEFAULT_OBSERVER.latitudeDegrees,
      verticalFieldOfViewDegrees:
        input.verticalFieldOfViewDegrees ??
        DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
    },
    gradient: `linear-gradient(${top}, ${bottom})`,
  };
}

/** How the constellation borders look. */
function toBoundaryStyle(
  input: SkyfieldInput,
): Pick<
  SkyfieldStyle,
  "boundaries" | "boundaryColor" | "boundaryOpacity" | "boundaryWidth"
> {
  return {
    boundaries: input.boundaries ?? DEFAULT_OPTIONS.boundaries,
    boundaryColor: input.boundaryColor ?? DEFAULT_OPTIONS.boundaryColor,
    boundaryOpacity: input.boundaryOpacity ?? DEFAULT_OPTIONS.boundaryOpacity,
    boundaryWidth: input.boundaryWidth ?? DEFAULT_OPTIONS.boundaryWidth,
  };
}

/** How the ecliptic looks. */
function toEclipticStyle(
  input: SkyfieldInput,
): Pick<
  SkyfieldStyle,
  "ecliptic" | "eclipticColor" | "eclipticOpacity" | "eclipticWidth"
> {
  return {
    ecliptic: input.ecliptic ?? DEFAULT_OPTIONS.ecliptic,
    eclipticColor: input.eclipticColor ?? DEFAULT_OPTIONS.eclipticColor,
    eclipticOpacity: input.eclipticOpacity ?? DEFAULT_OPTIONS.eclipticOpacity,
    eclipticWidth: input.eclipticWidth ?? DEFAULT_OPTIONS.eclipticWidth,
  };
}
