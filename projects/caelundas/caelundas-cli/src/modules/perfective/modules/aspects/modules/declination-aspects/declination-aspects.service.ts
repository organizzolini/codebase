import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { EphemerisService } from "../../../../../ephemeris/ephemeris.service";
import { physicalBodies } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-bodies.constants";
import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { EphemerisCoordinateService } from "../../../../../ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.service";
import { MathService } from "../../../../../ephemeris/modules/math/math.service";
import { ProgressiveUtilitiesService } from "../../../../../progressive-utilities/progressive-utilities.service";
import {
  DECLINATION_ORB_DEGREES,
  declinationAspects,
} from "../../aspects.constants";
import { symbolByDeclinationAspect } from "../../symbol-aspects.constants";
import { AspectEventFormattingService } from "../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.service";
import { ProgressiveAspectService } from "../aspects-utilities/modules/progressive-aspect/progressive-aspect.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type {
  Body,
  CoordinateEphemeris,
} from "../../../../../ephemeris/ephemeris.types";
import type { AspectPhase, DeclinationAspect } from "../../aspects.types";
import type { Moment } from "moment-timezone";

/**
 * Detects parallels (equal declinations) and contraparallels (equal and
 * opposite) between physical bodies. The two kinds are judged independently.
 */
@Injectable()
export class DeclinationAspectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly aspectEventFormattingService: AspectEventFormattingService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly ephemerisCoordinateService: EphemerisCoordinateService,
    private readonly ephemerisService: EphemerisService,
    private readonly mathService: MathService,
    private readonly progressiveAspectService: ProgressiveAspectService,
    private readonly progressiveUtilitiesService: ProgressiveUtilitiesService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(DeclinationAspectsService.name);
    this.pairs = this.mathService
      .getCombinations([...physicalBodies], 2)
      .flatMap(([first, second]) =>
        first === undefined || second === undefined
          ? []
          : [[first, second] as const],
      );
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  /** Every two bodies that can parallel each other. */
  readonly pairs: readonly (readonly [Body, Body])[];

  // 🔏 Private Methods

  /** The phase an aspect is in at the middle of three offsets from exact. */
  private detectPhase(
    previous: number,
    current: number,
    next: number,
  ): AspectPhase | null {
    if (Math.abs(current) > DECLINATION_ORB_DEGREES) {
      return null;
    }
    if ((previous < 0 && current >= 0) || (previous > 0 && current <= 0)) {
      return "perfective";
    }
    if (Math.abs(previous) > DECLINATION_ORB_DEGREES) {
      return "forming";
    }
    return Math.abs(next) > DECLINATION_ORB_DEGREES ? "dissolving" : null;
  }

  /** Degrees from exact: the declinations' difference, or sum for contra. */
  private getOffset(
    aspect: DeclinationAspect,
    pair: readonly [Body, Body],
    declinations: ReadonlyMap<Body, number>,
  ): number {
    const first = declinations.get(pair[0]) ?? Number.NaN;
    const second = declinations.get(pair[1]) ?? Number.NaN;
    return aspect === "parallel" ? first - second : first + second;
  }

  // 🌎 Public Methods

  /** Builds one boundary or exact event of a pair's declination aspect. */
  buildEvent(args: {
    aspect: DeclinationAspect;
    bodies: readonly [Body, Body];
    phase: AspectPhase;
    timestamp: Moment;
  }): DetectedCalendarEvent {
    const { aspect, bodies, phase, timestamp } = args;
    return this.aspectEventFormattingService.assembleSimpleAspectEvent({
      aspectName: aspect,
      aspectSymbol: symbolByDeclinationAspect[aspect],
      aspectTag: "Declination Aspect",
      body1: bodies[0],
      body2: bodies[1],
      log: (message, data) => {
        this.logger.info(message, undefined, data);
      },
      phase,
      timestamp,
    });
  }

  /** The parallels and contraparallels forming, exact or dissolving now. */
  detect(args: {
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
  }): DetectedCalendarEvent[] {
    const { coordinateEphemerisByBody, minute } = args;
    const [previous, current, next] = [-1, 0, 1].map((offset) =>
      this.getDeclinations({
        bodies: physicalBodies,
        coordinateEphemerisByBody,
        minute: minute.clone().add(offset, "minutes"),
      }),
    );
    if (!previous || !current || !next) {
      return [];
    }

    return this.pairs.flatMap((pair) =>
      declinationAspects.flatMap((aspect) => {
        const phase = this.detectPhase(
          this.getOffset(aspect, pair, previous),
          this.getOffset(aspect, pair, current),
          this.getOffset(aspect, pair, next),
        );
        return phase === null
          ? []
          : [
              this.buildEvent({
                aspect,
                bodies: pair,
                phase,
                timestamp: minute,
              }),
            ];
      }),
    );
  }

  /** Spans from each pair's forming to its dissolving. */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    return this.progressiveAspectService.buildSimpleAspectFamilyProgressiveEvents(
      {
        aspectTag: "Declination Aspect",
        events,
        getAspectGroupKey: (event) =>
          this.progressiveAspectService.buildAspectGroupKeyFromTags({
            aspects: declinationAspects,
            bodies: physicalBodies,
            tags: event.tags,
          }),
        getProgressiveEvent: (beginning, ending) =>
          this.progressiveAspectService.createSimpleAspectProgressiveEvent({
            aspects: declinationAspects,
            aspectTag: "Declination Aspect",
            beginning,
            bodies: physicalBodies,
            ending,
            isAspect: (value): value is DeclinationAspect =>
              (declinationAspects as readonly string[]).includes(value),
            isBody: (value): value is Body =>
              this.ephemerisConstantsService.isBody(value),
          }),
        pairProgressiveEvents: (beginnings, endings, label) =>
          this.progressiveUtilitiesService.pairProgressiveEvents(
            beginnings,
            endings,
            label,
          ),
        tagLabel: "declination aspect",
      },
    );
  }

  /** Each body's declination at a minute of its ephemeris, in degrees. */
  getDeclinations(args: {
    bodies: readonly Body[];
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
  }): Map<Body, number> {
    const { bodies, coordinateEphemerisByBody, minute } = args;
    const obliquity = this.ephemerisCoordinateService.getTrueObliquity(minute);
    const timestamp = minute.toISOString();

    return new Map(
      bodies.map((body) => {
        const ephemeris = EphemerisService.getBodyEphemeris(
          coordinateEphemerisByBody,
          body,
        );
        const coordinate = (field: "latitude" | "longitude"): number =>
          this.ephemerisService.getCoordinateFromEphemeris(
            ephemeris,
            timestamp,
            field,
          );
        return [
          body,
          this.mathService.getDeclination({
            latitude: coordinate("latitude"),
            longitude: coordinate("longitude"),
            obliquity,
          }),
        ];
      }),
    );
  }

  /** Degrees a pair can still drift before leaving orb; negative outside it. */
  getOrbMargin(args: {
    aspect: DeclinationAspect;
    bodies: readonly [Body, Body];
    declinations: ReadonlyMap<Body, number>;
  }): number {
    const { aspect, bodies, declinations } = args;
    return (
      DECLINATION_ORB_DEGREES -
      Math.abs(this.getOffset(aspect, bodies, declinations))
    );
  }
}
