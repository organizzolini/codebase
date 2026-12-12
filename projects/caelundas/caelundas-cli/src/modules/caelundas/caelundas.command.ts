import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { CalendarEventsService } from "../calendar-events/calendar-events.service";
import { EphemerisService } from "../ephemeris/ephemeris.service";

import { PROGRESSIVE_CHUNK_SIZE } from "./caelundas.constants";
import { InputService } from "./modules/input/input.service";
import { PerfectiveService } from "./modules/perfective/perfective.service";
import { ProgressiveService } from "./modules/progressive/progressive.service";

import type { DetectedCalendarEvent } from "../calendar-events/calendar-events.types";

/**
 * CLI entry point for caelundas. Reads observer coordinates and date range from environment variables, detects and upserts events into Postgres, and refreshes the read model.
 */
@Command({
  description: "Run the caelundas command",
  name: "caelundas",
})
@Injectable()
export class CaelundasCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(InputService)
    private readonly inputService: InputService,
    @Inject(PerfectiveService)
    private readonly perfectiveEventsService: PerfectiveService,
    @Inject(ProgressiveService)
    private readonly progressiveEventsService: ProgressiveService,
    @Inject(CalendarEventsService)
    private readonly calendarEventsService: CalendarEventsService,
    @Inject(EphemerisService)
    private readonly ephemerisService: EphemerisService,
  ) {
    super();
    this.logger.setContext(CaelundasCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Runs the calendar pipeline: stores the perfective events a day at a time
   * as each is detected, then the progressive events in chunks, then refreshes
   * the read model once.
   */
  async run(): Promise<void> {
    this.logger.debug("🚀 Starting a caelundas run", undefined, {
      arguments: process.argv.slice(2),
    });

    this.ephemerisService.verifyFiles();

    const input = this.inputService.parse();
    const observer = {
      latitude: input.latitude,
      longitude: input.longitude,
      timezone: input.timezone,
    };
    const store = async (events: DetectedCalendarEvent[]): Promise<void> =>
      this.calendarEventsService.upsert(events, observer, {
        refreshMetrics: false,
      });

    const perfectiveEvents: DetectedCalendarEvent[] = [];
    for (const dayEvents of this.perfectiveEventsService.detectByDay(input)) {
      perfectiveEvents.push(...dayEvents);
      await store(dayEvents);
    }
    this.logger.info("🔎 Detected perfective events", undefined, {
      count: perfectiveEvents.length,
    });

    const progressiveEvents = this.progressiveEventsService.detect(
      perfectiveEvents,
      input,
    );
    this.logger.info("🔎 Detected progressive events", undefined, {
      count: progressiveEvents.length,
    });
    for (
      let offset = 0;
      offset < progressiveEvents.length;
      offset += PROGRESSIVE_CHUNK_SIZE
    ) {
      await store(
        progressiveEvents.slice(offset, offset + PROGRESSIVE_CHUNK_SIZE),
      );
    }

    await this.calendarEventsService.refreshMetrics();

    this.logger.info("🏁 Completed a caelundas run", undefined, {
      detectedEvents: perfectiveEvents.length + progressiveEvents.length,
    });
  }
}
