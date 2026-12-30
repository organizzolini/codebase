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
import {
  DECAN_TAG_BY_DECAN,
  DEGREES_PER_DECAN,
  DEGREES_PER_HALF,
  DEGREES_PER_SIGN,
  PEAK_SYMBOL,
  TROPICAL_SIGNS,
} from "../../ingresses.constants";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type {
  Body,
  CoordinateEphemeris,
  Decan,
  Sign,
} from "../../../../../../../ephemeris/ephemeris.types";
import type { IngressArguments } from "../../ingresses.types";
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

  private static readonly ingressBaseTags = [
    "Astronomy",
    "Astrology",
    "Ingress",
  ];

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Maps an ecliptic longitude to its containing zodiac sign.
   */
  private static getSign(longitude: number): Sign {
    const sign = TROPICAL_SIGNS[Math.floor(longitude / DEGREES_PER_SIGN)];
    if (sign === undefined) {
      throw new Error(`🚫 Longitude ${longitude} not in any sign.`);
    }
    return sign;
  }

  /** Builds an ingress event, told apart by its kind's tags, symbol and words. */
  private buildEvent(args: {
    body: Body;
    date: Moment;
    kindTags?: readonly string[];
    sign: Sign;
    symbol: string;
    words: string;
  }): DetectedCalendarEvent {
    const { body, date, kindTags = [], sign, symbol, words } = args;
    const bodyCapitalized =
      this.ephemerisConstantsService.bodyDisplayName(body);
    const signCapitalized = _.startCase(sign);
    const description = `${bodyCapitalized} ${words} ${signCapitalized}`;

    return {
      description,
      end: date,
      start: date,
      summary: `${symbolByBody[body]}${symbol}${symbolBySign[sign]} ${description}`,
      tags: [
        ...IngressesComposerService.ingressBaseTags,
        ...kindTags,
        bodyCapitalized,
        signCapitalized,
      ],
    };
  }

  /** Logs an event as built. */
  private logBuiltEvent(event: DetectedCalendarEvent): DetectedCalendarEvent {
    this.logger.info("🗓️ Built a calendar event", undefined, {
      at: event.start.toISOString(),
      summary: event.summary,
    });

    return event;
  }

  // 🌎 Public Methods

  /**
   * Creates a decan ingress event: a body crossing into one of the three 10°
   * decans, each with a sub-ruler and symbol.
   */
  buildDecanIngressEvent(args: IngressArguments): DetectedCalendarEvent {
    const decan = this.resolveDecan(args.longitude);

    return this.logBuiltEvent(
      this.buildEvent({
        ...args,
        kindTags: ["Decan", DECAN_TAG_BY_DECAN[decan]],
        sign: IngressesComposerService.getSign(args.longitude),
        symbol: symbolByDecan[decan],
        words: `ingress decan ${decan}`,
      }),
    );
  }

  /**
   * Creates a peak ingress event when a body reaches the 15° midpoint of its
   * current sign, the peak expression of its energy.
   */
  buildPeakIngressEvent(args: IngressArguments): DetectedCalendarEvent {
    return this.logBuiltEvent(
      this.buildEvent({
        ...args,
        kindTags: ["Peak"],
        sign: IngressesComposerService.getSign(args.longitude),
        symbol: PEAK_SYMBOL,
        words: "peak ingress",
      }),
    );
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
    return this.buildEvent({ ...args, symbol: "→", words: "ingress" });
  }

  /**
   * Creates a zodiac sign ingress calendar event.
   *
   * @see {@link getSign} to derive sign from longitude
   */
  buildSignIngressEvent(args: IngressArguments): DetectedCalendarEvent {
    return this.logBuiltEvent(
      this.buildSignEntryEvent({
        ...args,
        sign: IngressesComposerService.getSign(args.longitude),
      }),
    );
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
    return Math.floor((longitude % DEGREES_PER_SIGN) / DEGREES_PER_DECAN) + 1;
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

    if (this.isSignIngress(args)) {
      return false;
    }

    const currentIsPastPeak =
      currentLongitude % DEGREES_PER_SIGN >= DEGREES_PER_HALF;
    const previousIsPastPeak =
      previousLongitude % DEGREES_PER_SIGN >= DEGREES_PER_HALF;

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
