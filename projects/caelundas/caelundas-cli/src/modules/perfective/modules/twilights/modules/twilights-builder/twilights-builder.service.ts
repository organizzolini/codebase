import { Inject, Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type { TwilightBoundary, TwilightSpan } from "../../twilights.types";
import type { Moment } from "moment-timezone";

/**
 * Builds twilight boundary events and derived interval events from paired transitions.
 */
@Injectable()
export class TwilightsBuilderService {
  // 🏗 Dependency Injection

  constructor(@Inject(LoggerService) private readonly logger: LoggerService) {
    this.logger.setContext(TwilightsBuilderService.name);
  }

  // 🔐 Private Fields

  private static readonly twilightBaseTags = [
    "Astronomy",
    "Astrology",
    "Twilight",
    "Sun",
  ];

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Builds the event of the Sun crossing a twilight boundary. */
  buildBoundaryEvent(
    boundary: TwilightBoundary,
    date: Moment,
  ): DetectedCalendarEvent {
    const { name, symbol } = boundary;
    const summary = `${symbol} ${name}`;
    const dateString = date.clone().tz("America/New_York").toISOString(true);
    this.logger.info("🗓️ Built a calendar event", undefined, {
      at: dateString,
      summary,
    });

    return {
      description: name,
      end: date,
      start: date,
      summary,
      tags: [...TwilightsBuilderService.twilightBaseTags, name],
    };
  }

  /** Builds the span between two twilight boundaries. */
  buildSpanEvent(
    span: TwilightSpan,
    beginning: DetectedCalendarEvent,
    ending: DetectedCalendarEvent,
  ): DetectedCalendarEvent {
    const { description, symbol, tag } = span;

    return {
      description,
      end: ending.start,
      start: beginning.start,
      summary: `${symbol} ${description}`,
      tags: [...TwilightsBuilderService.twilightBaseTags, tag],
    };
  }
}
