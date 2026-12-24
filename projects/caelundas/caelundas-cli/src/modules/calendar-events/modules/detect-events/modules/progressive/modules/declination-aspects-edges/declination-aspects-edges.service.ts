import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { BoundarySearchService } from "../../../../../../../boundary-search/boundary-search.service";
import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import {
  maximumSpeedByBody,
  physicalBodies,
} from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-bodies.constants";
import {
  DECLINATION_SEARCH_STEP_MINUTES,
  declinationAspects,
} from "../../../../../../../perfective/modules/aspects/aspects.constants";
import { DeclinationAspectsService } from "../../../../../../../perfective/modules/aspects/modules/declination-aspects/declination-aspects.service";

import type {
  EdgeEventsFinder,
  SweepWindow,
} from "../../../../../../../boundary-search/boundary-search.types";
import type { Body } from "../../../../../../../ephemeris/ephemeris.types";
import type { DeclinationAspect } from "../../../../../../../perfective/modules/aspects/aspects.types";
import type { DetectedCalendarEvent } from "../../../../../../calendar-events.types";
import type { Moment } from "moment-timezone";

/**
 * Finds the parallels and contraparallels the sweep window cut off: where one
 * in orb at its start formed, and where one in orb at its end dissolves.
 */
@Injectable()
export class DeclinationAspectsEdgesService implements EdgeEventsFinder {
  // 🏗 Dependency Injection

  constructor(
    private readonly boundarySearchService: BoundarySearchService,
    private readonly declinationAspectsService: DeclinationAspectsService,
    private readonly ephemerisService: EphemerisService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(DeclinationAspectsEdgesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  readonly family = "declinationAspects" as const;

  // 🔏 Private Methods

  /** The boundaries of every aspect in orb at one window edge. */
  private findBoundariesAt(
    direction: -1 | 1,
    from: Moment,
  ): DetectedCalendarEvent[] {
    const declinations = this.getDeclinationsAt(from, physicalBodies);
    const events: DetectedCalendarEvent[] = [];

    for (const [index, first] of physicalBodies.entries()) {
      for (const second of physicalBodies.slice(index + 1)) {
        const bodies = [first, second] as const;

        for (const aspect of declinationAspects) {
          const margin = this.declinationAspectsService.getOrbMargin({
            aspect,
            bodies,
            declinations,
          });
          if (margin >= 0) {
            events.push(this.findBoundary({ aspect, bodies, direction, from }));
          }
        }
      }
    }

    return events;
  }

  /** The boundary of one aspect in orb at a window edge, or its range limit. */
  private findBoundary(args: {
    aspect: DeclinationAspect;
    bodies: readonly [Body, Body];
    direction: -1 | 1;
    from: Moment;
  }): DetectedCalendarEvent {
    const { aspect, bodies, direction, from } = args;
    // A declination changes no faster than its body moves; the longitude
    // top speeds bound it amply.
    const speed = maximumSpeedByBody[bodies[0]] + maximumSpeedByBody[bodies[1]];
    const limit = this.boundarySearchService.getLimit(direction, from);
    const bracket = this.boundarySearchService.find({
      direction,
      from,
      isInside: (_minute, margin) => margin >= 0,
      leapMinutes: (_minute, margin) =>
        this.boundarySearchService.getLeapMinutes(margin, speed),
      limit,
      measure: (minute) =>
        this.declinationAspectsService.getOrbMargin({
          aspect,
          bodies,
          declinations: this.getDeclinationsAt(minute, bodies),
        }),
      stepMinutes: DECLINATION_SEARCH_STEP_MINUTES,
    });

    return this.declinationAspectsService.buildEvent({
      aspect,
      bodies,
      phase: direction === -1 ? "forming" : "dissolving",
      timestamp: bracket?.inside ?? limit,
    });
  }

  /** The bodies' declinations at one minute, from a fresh ephemeris. */
  private getDeclinationsAt(
    minute: Moment,
    bodies: readonly Body[],
  ): Map<Body, number> {
    return this.declinationAspectsService.getDeclinations({
      bodies,
      coordinateEphemerisByBody:
        this.ephemerisService.getCoordinateEphemerisByBody({
          bodies: [...bodies],
          end: minute,
          start: minute,
          timezone: "UTC",
        }),
      minute,
    });
  }

  // 🌎 Public Methods

  /** The forming and dissolving events the window cut off, at their minutes. */
  findEdgeEvents(window: SweepWindow): DetectedCalendarEvent[] {
    const events = [
      ...this.findBoundariesAt(-1, window.start),
      ...this.findBoundariesAt(1, window.end),
    ];

    this.logger.debug("📐 Completed declination edges", undefined, {
      count: events.length,
    });

    return events;
  }
}
