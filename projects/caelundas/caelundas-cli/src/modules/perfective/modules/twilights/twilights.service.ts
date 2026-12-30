import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { TwilightsBuilderService } from "./modules/twilights-builder/twilights-builder.service";
import { TwilightsComposerService } from "./modules/twilights-composer/twilights-composer.service";
import { TwilightsDetectorService } from "./modules/twilights-detector/twilights-detector.service";

import type { DetectedCalendarEvent } from "../../../calendar-events/calendar-events.types";
import type { AzimuthElevationEphemeris } from "../../../ephemeris/ephemeris.types";
import type { Moment } from "moment-timezone";

/**
 * Detects solar twilight transition events based on the Sun's elevation angle.
 *
 * Identifies the six daily twilight thresholds (astronomical/nautical/civil dawn and dusk)
 * by comparing the Sun's elevation across consecutive minutes. Also provides progressive
 * event detection for twilight period spans.
 */
@Injectable()
export class TwilightsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly twilightsBuilderService: TwilightsBuilderService,
    private readonly twilightsComposerService: TwilightsComposerService,
    private readonly twilightsDetectorService: TwilightsDetectorService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(TwilightsService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Detects twilight transition events at a minute, from solar depression angles: astronomical, nautical and civil dawn and dusk.
   */
  detect(args: {
    minute: Moment;
    sunAzimuthElevationEphemeris: AzimuthElevationEphemeris;
  }): DetectedCalendarEvent[] {
    const { minute, sunAzimuthElevationEphemeris } = args;
    const sunElevationSnapshot = this.twilightsDetectorService.getSunElevations(
      sunAzimuthElevationEphemeris,
      minute,
    );
    const events = this.twilightsDetectorService.buildTwilightTransitionEvents(
      sunElevationSnapshot,
      minute,
    );
    this.logger.debug("🔍 Detected twilight events", undefined, {
      count: events.length,
    });
    return events;
  }

  /**
   * Generates span events for the six twilight periods, daylight and night.
   * @see {@link pairProgressiveEvents} for pairing logic
   */
  detectProgressive(
    detectedEvents: DetectedCalendarEvent[],
  ): DetectedCalendarEvent[] {
    const twilightTagEvents = detectedEvents.filter((event) =>
      event.tags.includes("Twilight"),
    );
    const getEventsByTag = (tagName: string): DetectedCalendarEvent[] =>
      twilightTagEvents.filter((event) => event.tags.includes(tagName));

    const astronomicalDawnEvents = getEventsByTag("Astronomical Dawn");
    const nauticalDawnEvents = getEventsByTag("Nautical Dawn");
    const civilDawnEvents = getEventsByTag("Civil Dawn");
    const civilDuskEvents = getEventsByTag("Civil Dusk");
    const nauticalDuskEvents = getEventsByTag("Nautical Dusk");
    const astronomicalDuskEvents = getEventsByTag("Astronomical Dusk");

    const progressiveEvents = [
      ...this.twilightsComposerService.buildDawnProgressiveEvents(
        astronomicalDawnEvents,
        nauticalDawnEvents,
        civilDawnEvents,
      ),
      ...this.twilightsComposerService.buildDuskProgressiveEvents({
        astronomicalDuskEvents,
        civilDawnEvents,
        civilDuskEvents,
        nauticalDuskEvents,
      }),
      ...this.twilightsComposerService.pairAndBuild({
        beginnings: astronomicalDuskEvents,
        builder: (beginning, ending) =>
          this.twilightsBuilderService.getNightDurationEvent(beginning, ending),
        endings: astronomicalDawnEvents,
        label: "Night",
      }),
    ];
    this.logger.debug("🔍 Detected progressive twilight events", undefined, {
      count: progressiveEvents.length,
    });
    return progressiveEvents;
  }
}
