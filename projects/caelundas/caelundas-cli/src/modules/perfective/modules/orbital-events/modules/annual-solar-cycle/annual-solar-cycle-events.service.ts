import { Inject, Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import {
  ANNUAL_SOLAR_CYCLE_BASE_TAGS,
  APHELION_TAG,
  DEGREES_PER_HALF_YEAR,
  DEGREES_PER_SOLAR_YEAR_POINT,
  PERIHELION_TAG,
  SOLAR_CYCLE_EVENT_TIMEZONE,
  SOLAR_YEAR_POINTS,
  SYMBOL_BY_SOLAR_YEAR_POINT,
} from "./annual-solar-cycle.constants";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type {
  BuildSolarCycleEventArguments,
  SolarCycleLongitudes,
  SolarYearPoint,
} from "./annual-solar-cycle.types";
import type { Moment } from "moment-timezone";

/**
 * Builds annual solar cycle events and evaluates solar longitude thresholds.
 */
@Injectable()
export class AnnualSolarCycleEventsService {
  // 🏗 Dependency Injection

  constructor(@Inject(LoggerService) private readonly logger: LoggerService) {
    this.logger.setContext(AnnualSolarCycleEventsService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds a calendar event anchored at a single minute. */
  private buildSolarCycleEvent(
    args: BuildSolarCycleEventArguments,
  ): DetectedCalendarEvent {
    const { date, description, symbol, tag } = args;
    const summary = `${symbol} ${description}`;
    const dateString = date
      .clone()
      .tz(SOLAR_CYCLE_EVENT_TIMEZONE)
      .toISOString(true);
    this.logger.info("🗓️ Built a calendar event", undefined, {
      at: dateString,
      summary,
    });
    return {
      description,
      end: date,
      start: date,
      summary,
      tags: [...ANNUAL_SOLAR_CYCLE_BASE_TAGS, tag],
    };
  }

  /**
   * Returns true when the longitude crossed the threshold from below; at 0° it
   * wraps around from the year's second half to its first.
   */
  private hasCrossedSolarLongitude(
    args: SolarCycleLongitudes,
    threshold: number,
  ): boolean {
    const { currentLongitude, previousLongitude } = args;

    return threshold === 0
      ? currentLongitude < DEGREES_PER_HALF_YEAR &&
          previousLongitude > DEGREES_PER_HALF_YEAR
      : currentLongitude >= threshold && previousLongitude < threshold;
  }

  // 🌎 Public Methods

  /** Builds the solar aphelion event. */
  buildAphelionEvent(date: Moment): DetectedCalendarEvent {
    return this.buildSolarCycleEvent({
      date,
      description: "Solar Aphelion",
      symbol: "☀️❄️",
      tag: APHELION_TAG,
    });
  }

  /** Builds the solar perihelion event. */
  buildPerihelionEvent(date: Moment): DetectedCalendarEvent {
    return this.buildSolarCycleEvent({
      date,
      description: "Solar Perihelion",
      symbol: "☀️🔥",
      tag: PERIHELION_TAG,
    });
  }

  /** Builds the event of one point of the solar year. */
  buildPointEvent(point: SolarYearPoint, date: Moment): DetectedCalendarEvent {
    return this.buildSolarCycleEvent({
      date,
      description: point,
      symbol: SYMBOL_BY_SOLAR_YEAR_POINT[point],
      tag: point,
    });
  }

  /** The points of the solar year the Sun crossed, in year order. */
  getPointEvents(
    longitudes: SolarCycleLongitudes,
    date: Moment,
  ): DetectedCalendarEvent[] {
    return SOLAR_YEAR_POINTS.filter((_point, index) =>
      this.hasCrossedSolarLongitude(
        longitudes,
        index * DEGREES_PER_SOLAR_YEAR_POINT,
      ),
    ).map((point) => this.buildPointEvent(point, date));
  }
}
