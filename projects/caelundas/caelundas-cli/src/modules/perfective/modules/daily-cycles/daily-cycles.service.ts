import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { LoggerService } from "@codebase/observability";

import { MathService } from "../../../ephemeris/modules/math/math.service";

import { DailyCyclesBuilderService } from "./daily-cycles-builder.service";
import { DAILY_CYCLE_POINTS, MOON_SPANS } from "./daily-cycles.constants";

import type { DetectedCalendarEvent } from "../../../calendar-events/calendar-events.types";
import type {
  AzimuthElevationEphemeris,
  AzimuthElevationEphemerisBody,
} from "../../../ephemeris/ephemeris.types";
import type { DailyCycleWindows } from "./daily-cycles.types";
import type { Moment } from "moment-timezone";

/**
 * Detects daily solar and lunar cycle events based on azimuth and elevation data.
 *
 * Identifies the four key daily positions for both Sun and Moon: rise (horizon crossing
 * upward), zenith (highest point), set (horizon crossing downward), and nadir (lowest point).
 */
@Injectable()
export class DailyCyclesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly mathService: MathService,
    private readonly dailyCyclesBuilderService: DailyCyclesBuilderService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(DailyCyclesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The elevation and horizon clearance windows around a minute for one body. */
  private getWindows(args: {
    body: AzimuthElevationEphemerisBody;
    ephemeris: AzimuthElevationEphemeris;
    minute: Moment;
  }): DailyCycleWindows {
    const { body, ephemeris, minute } = args;

    return {
      clearance: this.dailyCyclesBuilderService.getHorizonClearanceWindow({
        body,
        ephemeris,
        minute,
      }),
      elevation: this.dailyCyclesBuilderService.getElevationWindow({
        ephemeris,
        minute,
      }),
    };
  }

  // 🌎 Public Methods

  /**
   * Runs both solar and lunar per-minute detectors and concatenates all hits.
   */
  detect(args: {
    minute: Moment;
    moonAzimuthElevationEphemeris: AzimuthElevationEphemeris;
    sunAzimuthElevationEphemeris: AzimuthElevationEphemeris;
  }): DetectedCalendarEvent[] {
    const {
      minute,
      moonAzimuthElevationEphemeris,
      sunAzimuthElevationEphemeris,
    } = args;
    const events = [
      ...this.getBodyEvents({
        body: "sun",
        ephemeris: sunAzimuthElevationEphemeris,
        minute,
      }),
      ...this.getBodyEvents({
        body: "moon",
        ephemeris: moonAzimuthElevationEphemeris,
        minute,
      }),
    ];
    this.logger.debug("🔍 Detected daily cycle events", undefined, {
      count: events.length,
    });
    return events;
  }

  /**
   * Pairs each moonrise with the moonset after it into the span the Moon is up,
   * and each moonset with the moonrise after it into the span it is down.
   */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    const crossings = _.sortBy(
      events.filter(
        (event) =>
          event.tags.includes("Moonrise") || event.tags.includes("Moonset"),
      ),
      (event) => event.start.valueOf(),
    );

    return crossings.flatMap((beginning, index) => {
      const ending = crossings[index + 1];

      if (ending === undefined) {
        return [];
      }

      return MOON_SPANS.filter(
        ({ from, to }) =>
          beginning.tags.includes(from) && ending.tags.includes(to),
      ).map((span) =>
        this.dailyCyclesBuilderService.buildMoonSpanEvent(
          span,
          beginning,
          ending,
        ),
      );
    });
  }

  /**
   * Detects a body's rise, zenith, set and nadir at a minute; rise and set use
   * −(34′ refraction + semidiameter).
   */
  getBodyEvents(args: {
    body: AzimuthElevationEphemerisBody;
    ephemeris: AzimuthElevationEphemeris;
    minute: Moment;
  }): DetectedCalendarEvent[] {
    const { body, minute } = args;
    const { clearance, elevation } = this.getWindows(args);
    const isReachedByKind = {
      nadir: this.mathService.isMinimum(elevation),
      rise: this.dailyCyclesBuilderService.isRise(clearance),
      set: this.dailyCyclesBuilderService.isSet(clearance),
      zenith: this.mathService.isMaximum(elevation),
    };

    return DAILY_CYCLE_POINTS.filter(
      (point) => point.body === body && isReachedByKind[point.kind],
    ).map((point) =>
      this.dailyCyclesBuilderService.buildPointEvent(point, minute),
    );
  }
}
