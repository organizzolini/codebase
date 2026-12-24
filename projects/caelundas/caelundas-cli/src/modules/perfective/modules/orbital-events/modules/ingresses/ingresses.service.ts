import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { BoundarySearchService } from "../../../../../boundary-search/boundary-search.service";
import { SweepScheduleService } from "../../../../../boundary-search/modules/sweep-schedule/sweep-schedule.service";
import { EphemerisService } from "../../../../../ephemeris/ephemeris.service";
import { maximumSpeedByBody } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-bodies.constants";
import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { signs } from "../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  ingressBodies as decanIngressBodies,
  ingressBodies as peakIngressBodies,
  ingressBodies as signIngressBodies,
} from "../../../../perfective.constants";

import {
  DEGREES_PER_SIGN,
  INGRESS_BOUNDARY_DEGREES,
} from "./ingresses.constants";
import { IngressStaysService } from "./modules/ingress-stays/ingress-stays.service";
import { IngressesComposerService } from "./modules/ingresses-composer/ingresses-composer.service";
import { SignTransitsService } from "./modules/sign-transits/sign-transits.service";

import type { SweepWindow } from "../../../../../boundary-search/boundary-search.types";
import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type {
  Body,
  CoordinateEphemeris,
  Sign,
} from "../../../../../ephemeris/ephemeris.types";
import type { Moment } from "moment-timezone";

/**
 * Detects zodiacal ingress events for celestial bodies entering new signs, decans, or sign peaks.
 *
 * Monitors ecliptic longitudes of tracked bodies to identify sign ingresses (every 30°),
 * decan ingresses (every 10°), and peak ingresses (maximum longitude within a sign).
 */
@Injectable()
export class IngressesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly ingressesComposerService: IngressesComposerService,
    private readonly ingressStaysService: IngressStaysService,
    private readonly logger: LoggerService,
    private readonly signTransitsService: SignTransitsService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
    private readonly boundarySearchService: BoundarySearchService,
    private readonly ephemerisService: EphemerisService,
    private readonly sweepScheduleService: SweepScheduleService,
  ) {
    this.logger.setContext(IngressesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  /**
   * Each sign's longitude range: twelve 30° tropical segments from 0°.
   */
  static readonly degreeRangeBySign: Record<
    Sign,
    { maximum: number; minimum: number }
  > = {
    aquarius: { maximum: 330, minimum: 300 },
    aries: { maximum: 30, minimum: 0 },
    cancer: { maximum: 120, minimum: 90 },
    capricorn: { maximum: 300, minimum: 270 },
    gemini: { maximum: 90, minimum: 60 },
    leo: { maximum: 150, minimum: 120 },
    libra: { maximum: 210, minimum: 180 },
    pisces: { maximum: 360, minimum: 330 },
    sagittarius: { maximum: 270, minimum: 240 },
    scorpio: { maximum: 240, minimum: 210 },
    taurus: { maximum: 60, minimum: 30 },
    virgo: { maximum: 180, minimum: 150 },
  };

  /**
   * Determines which zodiac sign corresponds to an ecliptic longitude.
   *
   * @throws If longitude is outside valid range.
   * @see {@link IngressesService.degreeRangeBySign} for sign boundaries
   */
  static getSign(longitude: number): Sign {
    const sign = signs.find((candidate) => {
      const { maximum, minimum } =
        IngressesService.degreeRangeBySign[candidate];
      return longitude >= minimum && longitude < maximum;
    });
    if (sign === undefined) {
      throw new Error(`🚫 Longitude ${longitude} not in any sign.`);
    }
    return sign;
  }

  // 🔏 Private Methods

  /**
   * One body's sign stays across a sweep window: its in-window ingresses,
   * preceded by the stay already underway and closed by the stay's true exit.
   */
  private buildWindowSpansForBody(
    body: Body,
    ingresses: DetectedCalendarEvent[],
    window: SweepWindow,
  ): DetectedCalendarEvent[] {
    const entry = this.signTransitsService.getEntry(body, window);

    return this.ingressesComposerService.buildProgressiveSpansForBody(
      this.ephemerisConstantsService.bodyDisplayName(body),
      [
        this.ingressesComposerService.buildSignEntryEvent({
          body,
          date: entry.start,
          sign: entry.sign,
        }),
        ...ingresses,
      ],
      this.signTransitsService.getExit(body, window),
    );
  }

  /** The bodies that may cross into a sign, decan or half at the minute. */
  private listDueBodies(args: {
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
  }): Body[] {
    const { coordinateEphemerisByBody, minute } = args;
    const timestamp = minute.toISOString();

    return this.sweepScheduleService.takeDue<Body>({
      ephemeris: coordinateEphemerisByBody,
      getQuietMinutes: (body) => {
        const into =
          this.ephemerisService.getCoordinateFromEphemeris(
            EphemerisService.getBodyEphemeris(coordinateEphemerisByBody, body),
            timestamp,
            "longitude",
          ) % DEGREES_PER_SIGN;

        return this.boundarySearchService.getLeapMinutes(
          Math.min(
            ...INGRESS_BOUNDARY_DEGREES.map((degrees) =>
              Math.abs(into - degrees),
            ),
          ),
          maximumSpeedByBody[body],
        );
      },
      minute,
      subjects: signIngressBodies,
    });
  }

  // 🌎 Public Methods

  /**
   * Delegates decan-ingress event construction to the composer service.
   */
  buildDecanIngressEvent(args: {
    body: Body;
    date: Moment;
    longitude: number;
  }): DetectedCalendarEvent {
    return this.ingressesComposerService.buildDecanIngressEvent(args);
  }

  /**
   * Creates a peak ingress event when a body reaches the 15° midpoint of its
   * current sign, the peak expression of its energy.
   */
  buildPeakIngressEvent(args: {
    body: Body;
    date: Moment;
    longitude: number;
  }): DetectedCalendarEvent {
    return this.ingressesComposerService.buildPeakIngressEvent(args);
  }

  /**
   * Creates a zodiac sign ingress calendar event.
   *
   * @see {@link getSign} to derive sign from longitude
   */
  buildSignIngressEvent(args: {
    body: Body;
    date: Moment;
    longitude: number;
  }): DetectedCalendarEvent {
    return this.ingressesComposerService.buildSignIngressEvent(args);
  }

  /**
   * Detects all ingress events (sign, decan, peak) at a specific minute.
   *
   */
  detect(args: {
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
  }): DetectedCalendarEvent[] {
    const due = { ...args, bodies: this.listDueBodies(args) };
    const events = [
      ...this.getSignIngressEvents(due),
      ...this.getDecanIngressEvents(due),
      ...this.getPeakIngressEvents(due),
    ];
    this.logger.debug("🔍 Detected ingress events", undefined, {
      count: events.length,
    });
    return events;
  }

  /**
   * Pairs consecutive ingresses per body into sign stays; given the sweep
   * window, also its edge stays and its decan and half stays.
   */
  detectProgressive(
    events: DetectedCalendarEvent[],
    window?: SweepWindow,
  ): DetectedCalendarEvent[] {
    const groupedByBody =
      this.ingressesComposerService.groupSignIngressEventsByBody(
        this.ingressesComposerService.filterSignIngressEvents(events),
      );
    const signStays =
      window === undefined
        ? Object.entries(groupedByBody)
            .filter(([bodyCapitalized]) => bodyCapitalized !== "")
            .flatMap(([bodyCapitalized, bodyIngresses]) =>
              this.ingressesComposerService.buildProgressiveSpansForBody(
                bodyCapitalized,
                bodyIngresses,
              ),
            )
        : signIngressBodies.flatMap((body) =>
            this.buildWindowSpansForBody(
              body,
              groupedByBody[
                this.ephemerisConstantsService.bodyDisplayName(body)
              ] ?? [],
              window,
            ),
          );
    const progressiveEvents =
      window === undefined
        ? signStays
        : [...signStays, ...this.ingressStaysService.detect(events, window)];

    this.logger.debug("🔍 Detected progressive ingress events", undefined, {
      count: progressiveEvents.length,
    });

    return progressiveEvents;
  }

  /**
   * Decan ingresses: a body crossing into a new 10° decan, excluding sign
   * boundaries, which are sign ingresses.
   */
  getDecanIngressEvents(args: {
    /** The bodies to check; every ingress body when left out. */
    bodies?: readonly Body[];
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
  }): DetectedCalendarEvent[] {
    const {
      bodies = decanIngressBodies,
      coordinateEphemerisByBody,
      minute,
    } = args;

    const previousMinute = minute.clone().subtract(1, "minute");

    const decanIngressEvents: DetectedCalendarEvent[] = [];

    for (const body of bodies) {
      const coordinateEphemeris = EphemerisService.getBodyEphemeris(
        coordinateEphemerisByBody,
        body,
      );

      const { currentLongitude, previousLongitude } =
        this.ingressesComposerService.getLongitudes({
          coordinateEphemeris,
          minute,
          previousMinute,
        });

      if (Number.isNaN(currentLongitude) || Number.isNaN(previousLongitude)) {
        continue;
      }

      const date = minute;
      const longitude = currentLongitude;

      if (
        !this.ingressesComposerService.isSignIngress({
          currentLongitude,
          previousLongitude,
        }) &&
        this.ingressesComposerService.isDecanIngress({
          currentLongitude,
          previousLongitude,
        })
      ) {
        decanIngressEvents.push(
          this.ingressesComposerService.buildDecanIngressEvent({
            body,
            date,
            longitude,
          }),
        );
      }
    }

    return decanIngressEvents;
  }

  /**
   * Detects peak ingresses, when a body reaches the 15° midpoint of its current
   * sign.
   */
  getPeakIngressEvents(args: {
    /** The bodies to check; every ingress body when left out. */
    bodies?: readonly Body[];
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
  }): DetectedCalendarEvent[] {
    const {
      bodies = peakIngressBodies,
      coordinateEphemerisByBody,
      minute,
    } = args;

    const previousMinute = minute.clone().subtract(1, "minute");

    const peakIngressEvents: DetectedCalendarEvent[] = [];

    for (const body of bodies) {
      const coordinateEphemeris = EphemerisService.getBodyEphemeris(
        coordinateEphemerisByBody,
        body,
      );

      const { currentLongitude, previousLongitude } =
        this.ingressesComposerService.getLongitudes({
          coordinateEphemeris,
          minute,
          previousMinute,
        });

      if (Number.isNaN(currentLongitude) || Number.isNaN(previousLongitude)) {
        continue;
      }

      const date = minute;
      const longitude = currentLongitude;

      if (
        this.ingressesComposerService.isPeakIngress({
          currentLongitude,
          previousLongitude,
        })
      ) {
        peakIngressEvents.push(
          this.ingressesComposerService.buildPeakIngressEvent({
            body,
            date,
            longitude,
          }),
        );
      }
    }

    return peakIngressEvents;
  }

  /**
   * Detects zodiac sign ingresses, when a body crosses a 30° longitude boundary;
   * monitors every configured body.
   */
  getSignIngressEvents(args: {
    /** The bodies to check; every ingress body when left out. */
    bodies?: readonly Body[];
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
  }): DetectedCalendarEvent[] {
    const {
      bodies = signIngressBodies,
      coordinateEphemerisByBody,
      minute,
    } = args;

    const previousMinute = minute.clone().subtract(1, "minute");

    const signIngressEvents: DetectedCalendarEvent[] = [];

    for (const body of bodies) {
      const coordinateEphemeris = EphemerisService.getBodyEphemeris(
        coordinateEphemerisByBody,
        body,
      );

      const { currentLongitude, previousLongitude } =
        this.ingressesComposerService.getLongitudes({
          coordinateEphemeris,
          minute,
          previousMinute,
        });

      if (Number.isNaN(currentLongitude) || Number.isNaN(previousLongitude)) {
        continue;
      }

      const date = minute;
      const longitude = currentLongitude;

      if (
        this.ingressesComposerService.isSignIngress({
          currentLongitude,
          previousLongitude,
        })
      ) {
        signIngressEvents.push(
          this.ingressesComposerService.buildSignIngressEvent({
            body,
            date,
            longitude,
          }),
        );
      }
    }

    return signIngressEvents;
  }
}
