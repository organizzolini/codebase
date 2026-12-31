import { RADIANS_PER_DEGREE } from "../../../../../../skyfield-canvas.constants";
import {
  SKY_VECTORS,
  TILTED_COORDINATES,
} from "../../../../skyfield-projection.constants";

import type {
  SkyfieldFrame,
  SkyPoint,
} from "../../../../use-skyfield-view.types";
import type {
  SkyTurn,
  UseSkyfieldOrientationResult,
} from "./use-skyfield-orientation.types";

// 🧩 Hook

/**
 * Turns the sky before a map draws it: the ecliptic onto the equator, then a polar map's middle off its pole.
 */
export function useSkyfieldOrientation(): UseSkyfieldOrientationResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { aimVectors, restorePoint, tiltCoordinates };
}

// 🔏 Private Functions

/** The turn that brings what is aimed at, below the pole on screen, to the pole. */
function aimAt({ aimDegrees, pole, rotationDegrees }: SkyfieldFrame): SkyTurn {
  return {
    angleDegrees: pole === "north" ? -aimDegrees : aimDegrees,
    meridianDegrees: 180 - rotationDegrees,
  };
}

/** Each point's part toward the window's bottom, east and north of a polar map aimed off its pole. */
function aimVectors(
  frame: SkyfieldFrame,
  coordinates: Float64Array,
): Float64Array {
  const { angleDegrees, meridianDegrees } = aimAt(frame);
  const cosine = Math.cos(angleDegrees * RADIANS_PER_DEGREE);
  const sine = Math.sin(angleDegrees * RADIANS_PER_DEGREE);
  const meridianCosine = Math.cos(meridianDegrees * RADIANS_PER_DEGREE);
  const meridianSine = Math.sin(meridianDegrees * RADIANS_PER_DEGREE);
  const vectors = readVectors(coordinates);
  const aimed = new Float64Array(vectors.length);

  // Plain arithmetic: this runs for every star of every frame.
  for (let index = 0; index < vectors.length; index += 3) {
    const first = Number(vectors[index]);
    const second = Number(vectors[index + 1]);
    const north = Number(vectors[index + 2]);
    const forward = first * meridianCosine + second * meridianSine;

    aimed[index] = forward * cosine + north * sine;
    aimed[index + 1] = second * meridianCosine - first * meridianSine;
    aimed[index + 2] = north * cosine - forward * sine;
  }

  return aimed;
}

/** Points as unit vectors toward right ascension 0h, 6h and the north, worked out once. */
function readVectors(coordinates: Float64Array): Float64Array {
  const kept = SKY_VECTORS.get(coordinates);

  if (kept !== undefined) {
    return kept;
  }

  const vectors = new Float64Array((coordinates.length / 2) * 3);

  for (let index = 0; index < coordinates.length; index += 2) {
    const ascension = Number(coordinates[index]) * 15 * RADIANS_PER_DEGREE;
    const declination = Number(coordinates[index + 1]) * RADIANS_PER_DEGREE;
    const place = (index / 2) * 3;

    vectors[place] = Math.cos(declination) * Math.cos(ascension);
    vectors[place + 1] = Math.cos(declination) * Math.sin(ascension);
    vectors[place + 2] = Math.sin(declination);
  }

  SKY_VECTORS.set(coordinates, vectors);

  return vectors;
}

/** The sky point a map reads at a place. */
function restorePoint(frame: SkyfieldFrame, point: SkyPoint): SkyPoint {
  const { aimDegrees, tiltDegrees } = frame;

  if (aimDegrees === 0 && tiltDegrees === 0) {
    return point;
  }

  const { angleDegrees, meridianDegrees } = aimAt(frame);
  const [hours = 0, degrees = 0] = turnSky(
    { angleDegrees: -tiltDegrees, meridianDegrees: 90 },
    turnSky(
      { angleDegrees: -angleDegrees, meridianDegrees },
      Float64Array.from(point),
    ),
  );

  return [((hours % 24) + 24) % 24, degrees];
}

/** The sky tilted about the equinoxes, kept while the tilt stays: a drift only turns it. */
function tiltCoordinates(
  { tiltDegrees }: SkyfieldFrame,
  coordinates: Float64Array,
): Float64Array {
  if (tiltDegrees === 0) {
    return coordinates;
  }

  const kept = TILTED_COORDINATES.get(coordinates);

  if (kept?.tiltDegrees === tiltDegrees) {
    return kept.tilted;
  }

  // Ecliptic longitude 90° lies as far north as the ecliptic goes.
  const tilted = turnSky(
    { angleDegrees: tiltDegrees, meridianDegrees: 90 },
    coordinates,
  );

  TILTED_COORDINATES.set(coordinates, { tiltDegrees, tilted });

  return tilted;
}

/** Hour and degree pairs after a turn. */
function turnSky(
  { angleDegrees, meridianDegrees }: SkyTurn,
  coordinates: Float64Array,
): Float64Array {
  const cosine = Math.cos(angleDegrees * RADIANS_PER_DEGREE);
  const sine = Math.sin(angleDegrees * RADIANS_PER_DEGREE);
  const turned = new Float64Array(coordinates.length);

  for (let index = 0; index < coordinates.length; index += 2) {
    const longitude =
      (Number(coordinates[index]) * 15 - meridianDegrees) * RADIANS_PER_DEGREE;
    const latitude = Number(coordinates[index + 1]) * RADIANS_PER_DEGREE;
    const level = Math.cos(latitude);
    const forward = level * Math.cos(longitude);
    const north = Math.sin(latitude);

    turned[index] =
      (Math.atan2(
        level * Math.sin(longitude),
        forward * cosine + north * sine,
      ) /
        RADIANS_PER_DEGREE +
        meridianDegrees) /
      15;
    turned[index + 1] =
      Math.asin(Math.max(-1, Math.min(1, north * cosine - forward * sine))) /
      RADIANS_PER_DEGREE;
  }

  return turned;
}
