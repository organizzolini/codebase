import { Injectable, Optional } from "@nestjs/common";

import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";

import type {
  Body,
  CoordinateEphemeris,
} from "../../../../../../../ephemeris/ephemeris.types";
import type {
  AspectBodies,
  AspectPhase,
  CachedLongitudesWindow,
} from "../../../../aspects.types";
import type { Moment } from "moment-timezone";

/**
 * Shared support helpers for aspect detection and phase boundary calculations.
 */
@Injectable()
export class AspectCalculationSupportService {
  // 🏗 Dependency Injection

  constructor(
    @Optional() private readonly ephemerisService?: EphemerisService,
  ) {}

  // 🔐 Private Fields

  /**
   * Each ephemeris's last window read: a sweep asks for one minute's window
   * once per tracked pair before moving on.
   */
  private readonly windowCache = new WeakMap<
    CoordinateEphemeris,
    CachedLongitudesWindow
  >();

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Computes a forming or dissolving boundary by comparing pattern existence between consecutive snapshots.
   */
  determineCompoundPhaseFromSnapshots(args: {
    checkPatternExists: (edges: AspectBodies[]) => boolean;
    currentAspectBodies: AspectBodies[];
    currentMinute: Moment;
    patternBodies: Body[];
    previousAspectBodies: AspectBodies[];
  }): null | { eventMinute: Moment; phase: AspectPhase } {
    const {
      checkPatternExists,
      currentAspectBodies,
      currentMinute,
      patternBodies,
      previousAspectBodies,
    } = args;
    const bodySet = new Set(patternBodies);
    const filterByBodies = (edges: AspectBodies[]): AspectBodies[] =>
      edges.filter(
        (edge) => bodySet.has(edge.bodies[0]) && bodySet.has(edge.bodies[1]),
      );

    const currentFiltered = filterByBodies(currentAspectBodies);
    const previousFiltered = filterByBodies(previousAspectBodies);

    const currentExists = checkPatternExists(currentFiltered);
    const previousExists = checkPatternExists(previousFiltered);

    if (currentExists && !previousExists) {
      return { eventMinute: currentMinute, phase: "forming" };
    }

    // A leg's simple dissolving event marks its last minute in orb, and the
    // registry drops the leg on that same minute, so the pattern dissolves then.
    if (!currentExists && previousExists) {
      return { eventMinute: currentMinute, phase: "dissolving" };
    }

    return null;
  }

  /**
   * Returns previous/current/next longitudes for one body from a body-keyed ephemeris map.
   */
  getLongitudesWindowForBody(args: {
    body: Body;
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
    nextMinute: Moment;
    previousMinute: Moment;
  }): { current: number; next: number; previous: number } {
    if (!this.ephemerisService) {
      throw new Error(
        "EphemerisService is required for getLongitudesWindowForBody",
      );
    }

    const {
      body,
      coordinateEphemerisByBody,
      minute,
      nextMinute,
      previousMinute,
    } = args;
    const ephemeris = EphemerisService.getBodyEphemeris(
      coordinateEphemerisByBody,
      body,
    );
    const cached = this.windowCache.get(ephemeris);
    if (
      cached?.minute === minute.valueOf() &&
      cached.previousMinute === previousMinute.valueOf() &&
      cached.nextMinute === nextMinute.valueOf()
    ) {
      return cached.window;
    }
    const window = this.ephemerisService.getLongitudesWindow({
      ephemeris,
      minute,
      next: nextMinute,
      previous: previousMinute,
    });
    this.windowCache.set(ephemeris, {
      minute: minute.valueOf(),
      nextMinute: nextMinute.valueOf(),
      previousMinute: previousMinute.valueOf(),
      window,
    });
    return window;
  }
}
