import { Injectable } from "@nestjs/common";

import { MathService } from "../../../../../ephemeris/modules/math/math.service";
import {
  ACTIVE_LONGITUDES_INSTANTS,
  angleByAspect,
  aspects,
  majorAspects,
  minorAspects,
  orbByAspect,
  specialtyAspects,
  TRACKED_PARTNERS_BY_BODY,
} from "../../aspects.constants";

import type { Body } from "../../../../../ephemeris/ephemeris.types";
import type {
  Aspect,
  AspectBodies,
  AspectPhase,
  BodyLongitudesWindow,
  LongitudesWindow,
  MajorAspect,
  MinorAspect,
  SpecialtyAspect,
} from "../../aspects.types";
import type { Moment } from "moment-timezone";

/**
 * NestJS provider exposing core aspect detection utilities.
 *
 * Two entry points are provided:
 * - {@link AspectsUtilitiesService#isAspect}: point-in-time orb check
 * - {@link AspectsUtilitiesService#getIsAspect}: factory that returns a phase-classification
 *   function (forming / perfective / dissolving) for a given set of aspects.
 */
@Injectable()
export class AspectsUtilitiesService {
  // 🏗 Dependency Injection

  constructor(private readonly mathService: MathService) {}

  // 🔐 Private Fields

  private static readonly trackedPairsByBodies = new WeakMap<
    readonly Body[],
    readonly { body1: Body; body2: Body }[]
  >();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Adapts two longitude windows to the shape expected by aspect-phase detectors.
   */
  static detectPhaseFromWindows(args: {
    body1LongitudesWindow: { current: number; next: number; previous: number };
    body2LongitudesWindow: { current: number; next: number; previous: number };
    detectAspectPhase: (args: {
      currentLongitudeBody1: number;
      currentLongitudeBody2: number;
      nextLongitudeBody1: number;
      nextLongitudeBody2: number;
      previousLongitudeBody1: number;
      previousLongitudeBody2: number;
    }) => AspectPhase | null;
  }): AspectPhase | null {
    const { body1LongitudesWindow, body2LongitudesWindow, detectAspectPhase } =
      args;
    return detectAspectPhase({
      currentLongitudeBody1: body1LongitudesWindow.current,
      currentLongitudeBody2: body2LongitudesWindow.current,
      nextLongitudeBody1: body1LongitudesWindow.next,
      nextLongitudeBody2: body2LongitudesWindow.next,
      previousLongitudeBody1: body1LongitudesWindow.previous,
      previousLongitudeBody2: body2LongitudesWindow.previous,
    });
  }

  /** Whether the tiers let two bodies aspect each other; symmetric. */
  static isTrackedAspectPair(body1: Body, body2: Body): boolean {
    return TRACKED_PARTNERS_BY_BODY.get(body1)?.has(body2) ?? false;
  }

  /**
   * The tracked pairs of each list of bodies, listed once: a sweep scans the
   * same list at every minute.
   */
  private static listTrackedPairs(
    bodies: readonly Body[],
  ): readonly { body1: Body; body2: Body }[] {
    const listed = AspectsUtilitiesService.trackedPairsByBodies.get(bodies);
    if (listed) return listed;
    const pairs = bodies.flatMap((body1, index) =>
      bodies
        .slice(index + 1)
        .filter((body2) =>
          AspectsUtilitiesService.isTrackedAspectPair(body1, body2),
        )
        .map((body2) => ({ body1, body2 })),
    );
    AspectsUtilitiesService.trackedPairsByBodies.set(bodies, pairs);
    return pairs;
  }

  /**
   * Iterates each tracked unordered body pair exactly once and collects callback results.
   */
  static scanUniqueBodyPairs<Result>(args: {
    bodies: readonly Body[];
    getValue: (args: { body1: Body; body2: Body }) => null | Result;
  }): Result[] {
    const { bodies, getValue } = args;
    const values: Result[] = [];

    for (const pair of AspectsUtilitiesService.listTrackedPairs(bodies)) {
      const value = getValue(pair);
      if (value !== null) {
        values.push(value);
      }
    }

    return values;
  }

  /**
   * Iterates each unique body pair for a minute and provides previous/next minute windows.
   */
  static scanUniqueBodyPairsAtMinute<EphemerisByBody, Result>(args: {
    bodies: readonly Body[];
    coordinateEphemerisByBody: EphemerisByBody;
    detect: (args: {
      body1: Body;
      body2: Body;
      coordinateEphemerisByBody: EphemerisByBody;
      minute: Moment;
      nextMinute: Moment;
      previousMinute: Moment;
    }) => null | Result;
    minute: Moment;
  }): Result[] {
    const { bodies, coordinateEphemerisByBody, detect, minute } = args;
    const previousMinute = minute.clone().subtract(1, "minute");
    const nextMinute = minute.clone().add(1, "minute");

    return AspectsUtilitiesService.scanUniqueBodyPairs({
      bodies,
      getValue: ({ body1, body2 }) =>
        detect({
          body1,
          body2,
          coordinateEphemerisByBody,
          minute,
          nextMinute,
          previousMinute,
        }),
    });
  }

  /** Computes previous, current, and next separation angles for a two-body longitude window. */
  private computeAngles(args: LongitudesWindow): {
    currentAngle: number;
    nextAngle: number;
    previousAngle: number;
  } {
    const {
      currentLongitudeBody1,
      currentLongitudeBody2,
      nextLongitudeBody1,
      nextLongitudeBody2,
      previousLongitudeBody1,
      previousLongitudeBody2,
    } = args;
    const previousAngle = this.mathService.getAngle(
      previousLongitudeBody1,
      previousLongitudeBody2,
    );
    const currentAngle = this.mathService.getAngle(
      currentLongitudeBody1,
      currentLongitudeBody2,
    );
    const nextAngle = this.mathService.getAngle(
      nextLongitudeBody1,
      nextLongitudeBody2,
    );
    return { currentAngle, nextAngle, previousAngle };
  }

  /** Resolves whether the aspect is entering, exacting, or leaving orb at the current minute. */
  private getAspectPhase(args: {
    angles: { currentAngle: number; nextAngle: number; previousAngle: number };
    aspect: Aspect;
    longitudes: LongitudesWindow;
  }): AspectPhase | null {
    const { angles, aspect, longitudes } = args;
    const aspectAngle = angleByAspect[aspect];
    const orb = orbByAspect[aspect];
    const previousInOrb = Math.abs(angles.previousAngle - aspectAngle) <= orb;
    const currentInOrb = Math.abs(angles.currentAngle - aspectAngle) <= orb;
    const nextInOrb = Math.abs(angles.nextAngle - aspectAngle) <= orb;
    if (currentInOrb && this.isPerfective({ angles, aspect, longitudes })) {
      return "perfective";
    }
    if (!previousInOrb && currentInOrb) {
      return "forming";
    }
    if (currentInOrb && !nextInOrb) {
      return "dissolving";
    }
    return null;
  }

  /**
   * Signed offset of body 1 from body 2 relative to an aspect angle, wrapped to [−180°, 180°).
   */
  private getSignedOffset(args: {
    aspectAngle: number;
    longitudeBody1: number;
    longitudeBody2: number;
  }): number {
    const { aspectAngle, longitudeBody1, longitudeBody2 } = args;
    return (
      this.mathService.normalizeDegrees(
        longitudeBody1 - longitudeBody2 - aspectAngle + 180,
      ) - 180
    );
  }

  /** Checks whether the aspect becomes exact between the previous and current minute. */
  private isPerfective(args: {
    angles: { currentAngle: number; previousAngle: number };
    aspect: Aspect;
    longitudes: LongitudesWindow;
  }): boolean {
    const { angles, aspect, longitudes } = args;
    const aspectAngle = angleByAspect[aspect];
    if (aspect === "conjunct" || aspect === "opposite") {
      return this.isSignedOffsetSignChange({ aspectAngle, longitudes });
    }

    return this.isPerfectiveByUnsignedAngle(
      angles.previousAngle - aspectAngle,
      angles.currentAngle - aspectAngle,
    );
  }

  /** Detects perfection by zero-crossing of the unsigned separation minus the aspect angle. */
  private isPerfectiveByUnsignedAngle(
    previousDifference: number,
    currentDifference: number,
  ): boolean {
    return (
      (previousDifference >= 0 && currentDifference <= 0) ||
      (previousDifference <= 0 && currentDifference >= 0)
    );
  }

  /**
   * Detects perfection when the signed offset from the aspect angle changes sign;
   * the orb gate keeps the ±180° wrap out.
   */
  private isSignedOffsetSignChange(args: {
    aspectAngle: number;
    longitudes: LongitudesWindow;
  }): boolean {
    const { aspectAngle, longitudes } = args;
    const previousOffset = this.getSignedOffset({
      aspectAngle,
      longitudeBody1: longitudes.previousLongitudeBody1,
      longitudeBody2: longitudes.previousLongitudeBody2,
    });
    const currentOffset = this.getSignedOffset({
      aspectAngle,
      longitudeBody1: longitudes.currentLongitudeBody1,
      longitudeBody2: longitudes.currentLongitudeBody2,
    });
    return (
      (previousOffset < 0 && currentOffset >= 0) ||
      (previousOffset > 0 && currentOffset <= 0)
    );
  }

  // 🌎 Public Methods

  /**
   * Body pairs in an aspect since before this minute, leaving out one that
   * forms now and keeping one that dissolves now, as a sweep's registry would.
   */
  getActiveAspectBodies(args: {
    aspects: readonly Aspect[];
    bodies: readonly Body[];
    getLongitudesWindow: (window: {
      body: Body;
      minute: Moment;
      nextMinute: Moment;
      previousMinute: Moment;
    }) => BodyLongitudesWindow;
    minute: Moment;
  }): AspectBodies[] {
    const {
      aspects: aspectsToCheck,
      bodies,
      getLongitudesWindow,
      minute,
    } = args;
    const previousMinute = minute.clone().subtract(1, "minute");
    const nextMinute = minute.clone().add(1, "minute");
    const windowByBody = new Map(
      bodies.map((body) => [
        body,
        getLongitudesWindow({ body, minute, nextMinute, previousMinute }),
      ]),
    );
    return AspectsUtilitiesService.scanUniqueBodyPairs({
      bodies,
      getValue: ({ body1, body2 }): AspectBodies | null => {
        const window1 = windowByBody.get(body1);
        const window2 = windowByBody.get(body2);
        if (!window1 || !window2) return null;
        const aspect = aspectsToCheck.find((candidate) =>
          ACTIVE_LONGITUDES_INSTANTS.every((instant) =>
            this.isAspect({
              aspect: candidate,
              longitudeBody1: window1[instant],
              longitudeBody2: window2[instant],
            }),
          ),
        );
        return aspect ? { aspect, bodies: [body1, body2] } : null;
      },
    });
  }

  /**
   * Returns a phase detector for the aspects, reading three minutes;
   * conjunctions and oppositions are perfective on a signed crossing.
   */
  getIsAspect(
    aspectsToDetect: Aspect[],
  ): (args: LongitudesWindow) => AspectPhase | null {
    return (longitudes) => {
      const angles = this.computeAngles(longitudes);
      for (const aspect of aspectsToDetect) {
        const phase = this.getAspectPhase({ angles, aspect, longitudes });
        if (phase !== null) {
          return phase;
        }
      }
      return null;
    };
  }

  /**
   * Degrees of separation a pair can still change by before leaving the aspect's
   * orb; negative once outside it.
   */
  getOrbMargin(args: {
    aspect: Aspect;
    longitudeBody1: number;
    longitudeBody2: number;
  }): number {
    const { aspect, longitudeBody1, longitudeBody2 } = args;
    const angle = this.mathService.getAngle(longitudeBody1, longitudeBody2);
    return orbByAspect[aspect] - Math.abs(angle - angleByAspect[aspect]);
  }

  /**
   * Returns `true` when the angular separation between two bodies falls within
   * the configured orb for the given aspect.
   */
  isAspect(args: {
    aspect: Aspect;
    longitudeBody1: number;
    longitudeBody2: number;
  }): boolean {
    const { aspect, longitudeBody1, longitudeBody2 } = args;
    const angle = this.mathService.getAngle(longitudeBody1, longitudeBody2);
    const difference = Math.abs(angle - angleByAspect[aspect]);
    return difference <= orbByAspect[aspect];
  }

  /**
   * Narrows an arbitrary string to the `Aspect` union at runtime.
   */
  isAspectName(aspect: string): aspect is Aspect {
    return (aspects as readonly string[]).includes(aspect);
  }

  /**
   * Narrows an arbitrary string to the `MajorAspect` union at runtime.
   */
  isMajorAspectName(majorAspect: string): majorAspect is MajorAspect {
    return (majorAspects as readonly string[]).includes(majorAspect);
  }

  /**
   * Narrows an arbitrary string to the `MinorAspect` union at runtime.
   */
  isMinorAspectName(minorAspect: string): minorAspect is MinorAspect {
    return (minorAspects as readonly string[]).includes(minorAspect);
  }

  /**
   * Narrows an arbitrary string to the `SpecialtyAspect` union at runtime.
   */
  isSpecialtyAspectName(
    specialtyAspect: string,
  ): specialtyAspect is SpecialtyAspect {
    return (specialtyAspects as readonly string[]).includes(specialtyAspect);
  }
}
