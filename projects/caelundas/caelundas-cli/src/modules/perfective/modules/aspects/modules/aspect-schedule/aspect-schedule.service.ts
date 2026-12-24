import { Injectable } from "@nestjs/common";

import { BoundarySearchService } from "../../../../../boundary-search/boundary-search.service";
import { SweepScheduleService } from "../../../../../boundary-search/modules/sweep-schedule/sweep-schedule.service";
import { EphemerisService } from "../../../../../ephemeris/ephemeris.service";
import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { MathService } from "../../../../../ephemeris/modules/math/math.service";
import { aspectBodies } from "../../aspects.constants";
import { AspectsUtilitiesService } from "../aspects-utilities/aspects-utilities.service";

import { ASPECT_BOUNDARY_ANGLES } from "./aspect-schedule.constants";

import type {
  Body,
  CoordinateEphemeris,
} from "../../../../../ephemeris/ephemeris.types";
import type { ScheduledPair } from "./aspect-schedule.types";
import type { Moment } from "moment-timezone";

/**
 * Tells a sweep which body pairs to check at a minute: a pair is left out while
 * its bodies, even at their top speeds, cannot reach a boundary of any aspect.
 */
@Injectable()
export class AspectScheduleService {
  // 🏗 Dependency Injection

  constructor(
    private readonly boundarySearchService: BoundarySearchService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly ephemerisService: EphemerisService,
    private readonly mathService: MathService,
    private readonly sweepScheduleService: SweepScheduleService,
  ) {
    this.pairs = AspectsUtilitiesService.scanUniqueBodyPairs({
      bodies: aspectBodies,
      getValue: ({ body1, body2 }): ScheduledPair => ({
        bodies: [body1, body2],
        degreesPerDay: this.ephemerisConstantsService.getMaximumRelativeSpeed(
          body1,
          body2,
        ),
      }),
    });
  }

  // 🔐 Private Fields

  private readonly pairs: readonly ScheduledPair[];

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Minutes a pair at this separation surely keeps its aspects for. */
  private getQuietMinutes(separation: number, degreesPerDay: number): number {
    let distance = Number.POSITIVE_INFINITY;
    for (const angle of ASPECT_BOUNDARY_ANGLES) {
      distance = Math.min(distance, Math.abs(separation - angle));
    }

    return this.boundarySearchService.getLeapMinutes(distance, degreesPerDay);
  }

  // 🌎 Public Methods

  /**
   * The pairs whose aspects may begin, be exact or end at the minute, in the
   * order the detectors scan them.
   */
  listDuePairs(args: {
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
  }): (readonly [Body, Body])[] {
    const { coordinateEphemerisByBody, minute } = args;
    const timestamp = minute.toISOString();
    const longitudeOf = (body: Body): number =>
      this.ephemerisService.getCoordinateFromEphemeris(
        EphemerisService.getBodyEphemeris(coordinateEphemerisByBody, body),
        timestamp,
        "longitude",
      );

    return this.sweepScheduleService
      .takeDue({
        ephemeris: coordinateEphemerisByBody,
        getQuietMinutes: ({ bodies: [body1, body2], degreesPerDay }) =>
          this.getQuietMinutes(
            this.mathService.getAngle(longitudeOf(body1), longitudeOf(body2)),
            degreesPerDay,
          ),
        minute,
        subjects: this.pairs,
      })
      .map(({ bodies }) => bodies);
  }
}
