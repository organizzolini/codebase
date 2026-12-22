import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { LoggerService } from "@codebase/observability";

import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import { EphemerisConstantsService } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.service";
import {
  signs,
  symbolByBody,
  symbolByDecan,
  symbolBySign,
} from "../../../../../../../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";
import { ingressBodies as signIngressBodies } from "../../../../../../perfective.constants";
import { DECAN_TAG_BY_DECAN, PEAK_SYMBOL } from "../../ingresses.constants";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type {
  Body,
  CoordinateEphemeris,
  Decan,
  Sign,
} from "../../../../../../../ephemeris/ephemeris.types";
import type { Moment } from "moment-timezone";

/** Event building and ingress detection helpers for {@link IngressesService}. */
@Injectable()
export class IngressesComposerService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly ephemerisService: EphemerisService,
    private readonly ephemerisConstantsService: EphemerisConstantsService,
  ) {
    this.logger.setContext(IngressesComposerService.name);
  }

  // 🔐 Private Fields

  private static readonly degreeRangeBySign: Record<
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
  private static readonly ingressBaseTags = [
    "Astronomy",
    "Astrology",
    "Ingress",
  ];

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Maps an ecliptic longitude to its containing zodiac sign range.
   */
  private static getSign(longitude: number): Sign {
    const sign = signs.find((candidate) => {
      const { maximum, minimum } =
        IngressesComposerService.degreeRangeBySign[candidate];
      return longitude >= minimum && longitude < maximum;
    });
    if (sign === undefined) {
      throw new Error(`🚫 Longitude ${longitude} not in any sign.`);
    }
    return sign;
  }

  // 🌎 Public Methods

  /**
   * Creates a decan ingress event: a body crossing into one of the three 10°
   * decans, each with a sub-ruler and symbol.
   */
  buildDecanIngressEvent(args: {
    body: Body;
    date: Moment;
    longitude: number;
  }): DetectedCalendarEvent {
    const event = this.buildDecanIngressEventObject(args);
    this.logger.info("🗓️ Built a calendar event", undefined, {
      at: args.date.toISOString(),
      summary: event.summary,
    });
    return event;
  }

  /**
   * Builds the decan ingress payload without logging side effects.
   */
  buildDecanIngressEventObject(args: {
    body: Body;
    date: Moment;
    longitude: number;
  }): DetectedCalendarEvent {
    const { body, date, longitude } = args;
    const sign = IngressesComposerService.getSign(longitude);
    const decan = this.resolveDecan(longitude);
    const bodyCapitalized =
      this.ephemerisConstantsService.bodyDisplayName(body);
    const signCapitalized = _.upperFirst(sign);
    const description = `${bodyCapitalized} ingress decan ${decan} ${signCapitalized}`;
    const summary = `${symbolByBody[body]}${symbolByDecan[decan]}${symbolBySign[sign]} ${description}`;
    return {
      description,
      end: date,
      start: date,
      summary,
      tags: [
        ...IngressesComposerService.ingressBaseTags,
        "Decan",
        DECAN_TAG_BY_DECAN[decan],
        bodyCapitalized,
        signCapitalized,
      ],
    };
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
    const { body, date, longitude } = args;
    const sign = IngressesComposerService.getSign(longitude);
    const bodyCapitalized =
      this.ephemerisConstantsService.bodyDisplayName(body);
    const signCapitalized = _.upperFirst(sign);
    const bodySymbol = symbolByBody[body];
    const signSymbol = symbolBySign[sign];

    const description = `${bodyCapitalized} peak ingress ${signCapitalized}`;
    const summary = `${bodySymbol}${PEAK_SYMBOL}${signSymbol} ${description}`;

    this.logger.info("🗓️ Built a calendar event", undefined, {
      at: date.toISOString(),
      summary,
    });

    const peakIngressEvent: DetectedCalendarEvent = {
      description,
      end: date,
      start: date,
      summary,
      tags: [
        ...IngressesComposerService.ingressBaseTags,
        "Peak",
        bodyCapitalized,
        signCapitalized,
      ],
    };

    return peakIngressEvent;
  }

  /**
   * Converts ordered sign-ingress instants into contiguous per-sign duration
   * spans; the last stay runs to `closingEnd` when one is given.
   */
  buildProgressiveSpansForBody(
    bodyCapitalized: string,
    events: DetectedCalendarEvent[],
    closingEnd?: Moment,
  ): DetectedCalendarEvent[] {
    const progressiveSpans: DetectedCalendarEvent[] = [];
    const sortedIngresses = _.sortBy(events, (event) => event.start.valueOf());
    for (const [index, entering] of sortedIngresses.entries()) {
      const exit = sortedIngresses[index + 1]?.start ?? closingEnd;
      if (exit === undefined) {
        continue;
      }
      progressiveSpans.push(
        this.getSignIngressDurationEvent(entering, exit, bodyCapitalized),
      );
    }
    return progressiveSpans;
  }

  /**
   * Creates the sign ingress event for a body entering `sign` at `date`, with
   * no log line.
   */
  buildSignEntryEvent(args: {
    body: Body;
    date: Moment;
    sign: Sign;
  }): DetectedCalendarEvent {
    const { body, date, sign } = args;
    const bodyCapitalized =
      this.ephemerisConstantsService.bodyDisplayName(body);
    const signCapitalized = _.startCase(sign);
    const description = `${bodyCapitalized} ingress ${signCapitalized}`;

    return {
      description,
      end: date,
      start: date,
      summary: `${symbolByBody[body]}→${symbolBySign[sign]} ${description}`,
      tags: [
        ...IngressesComposerService.ingressBaseTags,
        bodyCapitalized,
        signCapitalized,
      ],
    };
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
    const { body, date, longitude } = args;
    const signIngressEvent = this.buildSignEntryEvent({
      body,
      date,
      sign: IngressesComposerService.getSign(longitude),
    });

    this.logger.info("🗓️ Built a calendar event", undefined, {
      at: date.toISOString(),
      summary: signIngressEvent.summary,
    });

    return signIngressEvent;
  }

  /**
   * Extracts sign and body from tags.
   */
  extractSignAndBodyFromTags(
    tags: string[],
    bodyCapitalized: string,
  ): {
    body: Body;
    bodyCapitalized: string;
    sign: Sign;
    signCapitalized: string;
  } {
    const signCapitalized = tags.find((tag) =>
      signs.map((sign) => _.startCase(sign)).includes(tag),
    );
    if (!signCapitalized) {
      throw new Error(`Could not extract sign from tags: ${tags.join(", ")}`);
    }
    const bodyFromName =
      this.ephemerisConstantsService.bodyFromDisplayName(bodyCapitalized);
    const signLower = signCapitalized.toLowerCase();
    if (
      bodyFromName === undefined ||
      !this.ephemerisConstantsService.isSign(signLower)
    ) {
      throw new Error(
        `Could not extract typed values from tags: ${tags.join(", ")}`,
      );
    }
    return {
      body: bodyFromName,
      bodyCapitalized,
      sign: signLower,
      signCapitalized,
    };
  }

  /**
   * Keeps only sign-boundary ingress events, excluding decan and peak markers.
   */
  filterSignIngressEvents(
    events: DetectedCalendarEvent[],
  ): DetectedCalendarEvent[] {
    return events.filter(
      (event) =>
        event.tags.includes("Ingress") &&
        !event.tags.includes("Decan") &&
        !event.tags.includes("Peak"),
    );
  }

  /**
   * Maps longitude to decan number (1-3) relative to the current sign start degree.
   */
  getDecan(longitude: number): number {
    const sign = IngressesComposerService.getSign(longitude);
    const { minimum: minimum } =
      IngressesComposerService.degreeRangeBySign[sign];
    return Math.floor((longitude - minimum) / 10) + 1;
  }

  /**
   * Retrieves current and previous longitudes for minute-boundary ingress checks.
   */
  getLongitudes(args: {
    coordinateEphemeris: CoordinateEphemeris;
    minute: Moment;
    previousMinute: Moment;
  }): { currentLongitude: number; previousLongitude: number } {
    const { coordinateEphemeris, minute, previousMinute } = args;
    const currentLongitude = this.ephemerisService.getCoordinateFromEphemeris(
      coordinateEphemeris,
      minute.toISOString(),
      "longitude",
    );
    const previousLongitude = this.ephemerisService.getCoordinateFromEphemeris(
      coordinateEphemeris,
      previousMinute.toISOString(),
      "longitude",
    );
    return { currentLongitude, previousLongitude };
  }

  /**
   * Builds a progressive sign-stay event from an entering ingress and the minute the stay ends.
   */
  getSignIngressDurationEvent(
    entering: DetectedCalendarEvent,
    exit: Moment,
    bodyCapitalized: string,
  ): DetectedCalendarEvent {
    const { body, sign, signCapitalized } = this.extractSignAndBodyFromTags(
      entering.tags,
      bodyCapitalized,
    );
    const bodySymbol = symbolByBody[body];
    const signSymbol = symbolBySign[sign];
    return {
      description: `${bodyCapitalized} in ${signCapitalized}`,
      end: exit,
      start: entering.start,
      summary: `${bodySymbol}${signSymbol} ${bodyCapitalized} in ${signCapitalized}`,
      tags: [
        "Astronomy",
        "Astrology",
        "Ingress",
        bodyCapitalized,
        signCapitalized,
      ],
    };
  }

  /**
   * Groups sign ingress events by body.
   */
  groupSignIngressEventsByBody(
    events: DetectedCalendarEvent[],
  ): Record<string, DetectedCalendarEvent[]> {
    return _.groupBy(events, (event) => {
      const bodyCapitalized = event.tags.find((tag) =>
        signIngressBodies
          .map((signIngressBody) =>
            this.ephemerisConstantsService.bodyDisplayName(signIngressBody),
          )
          .includes(tag),
      );
      return bodyCapitalized || "";
    });
  }

  /**
   * Returns `true` when the decan index changes between consecutive minutes.
   */
  isDecanIngress(args: {
    currentLongitude: number;
    previousLongitude: number;
  }): boolean {
    const { currentLongitude, previousLongitude } = args;
    return this.getDecan(currentLongitude) !== this.getDecan(previousLongitude);
  }

  /**
   * Whether a longitude crosses the 15° in-sign midpoint, forward or backward
   * within one sign; a move between signs is never a peak.
   */
  isPeakIngress(args: {
    currentLongitude: number;
    previousLongitude: number;
  }): boolean {
    const { currentLongitude, previousLongitude } = args;

    const sign = IngressesComposerService.getSign(currentLongitude);
    if (sign !== IngressesComposerService.getSign(previousLongitude)) {
      return false;
    }

    const { minimum } = IngressesComposerService.degreeRangeBySign[sign];
    const currentIsPastPeak = currentLongitude - minimum >= 15;
    const previousIsPastPeak = previousLongitude - minimum >= 15;

    return currentIsPastPeak !== previousIsPastPeak;
  }

  /**
   * Returns `true` when consecutive longitudes resolve to different zodiac signs.
   */
  isSignIngress(args: {
    currentLongitude: number;
    previousLongitude: number;
  }): boolean {
    const { currentLongitude, previousLongitude } = args;
    return (
      IngressesComposerService.getSign(currentLongitude) !==
      IngressesComposerService.getSign(previousLongitude)
    );
  }

  /**
   * Converts numeric decan to the validated `Decan` union and throws on invalid values.
   */
  resolveDecan(longitude: number): Decan {
    const decanString = String(this.getDecan(longitude));
    if (!this.ephemerisConstantsService.isDecan(decanString)) {
      throw new Error(`Invalid decan value: ${decanString}`);
    }
    return decanString;
  }
}
