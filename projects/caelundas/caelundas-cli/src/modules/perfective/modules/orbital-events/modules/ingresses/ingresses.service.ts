import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { EphemerisService } from "../../../../../ephemeris/ephemeris.service";
import { EphemerisConstantsService } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import { signs } from "../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import {
  ingressBodies as decanIngressBodies,
  ingressBodies as peakIngressBodies,
  ingressBodies as signIngressBodies,
} from "../../../../perfective.constants";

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
    const events = [
      ...this.getSignIngressEvents(args),
      ...this.getDecanIngressEvents(args),
      ...this.getPeakIngressEvents(args),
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
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
  }): DetectedCalendarEvent[] {
    const { coordinateEphemerisByBody, minute } = args;

    const previousMinute = minute.clone().subtract(1, "minute");

    const decanIngressEvents: DetectedCalendarEvent[] = [];

    for (const body of decanIngressBodies) {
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
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
  }): DetectedCalendarEvent[] {
    const { coordinateEphemerisByBody, minute } = args;

    const previousMinute = minute.clone().subtract(1, "minute");

    const peakIngressEvents: DetectedCalendarEvent[] = [];

    for (const body of peakIngressBodies) {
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
    coordinateEphemerisByBody: Partial<Record<Body, CoordinateEphemeris>>;
    minute: Moment;
  }): DetectedCalendarEvent[] {
    const { coordinateEphemerisByBody, minute } = args;

    const previousMinute = minute.clone().subtract(1, "minute");

    const signIngressEvents: DetectedCalendarEvent[] = [];

    for (const body of signIngressBodies) {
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
