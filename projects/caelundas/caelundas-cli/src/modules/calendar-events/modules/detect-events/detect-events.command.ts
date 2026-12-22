import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { EphemerisService } from "../../../ephemeris/ephemeris.service";
import { InputService } from "../../../input/input.service";
import { PerfectiveService } from "../../../perfective/perfective.service";
import { CalendarEventsService } from "../../calendar-events.service";

import { PROGRESSIVE_CHUNK_SIZE } from "./detect-events.constants";
import { ProgressiveService } from "./modules/progressive/progressive.service";

import type { Input } from "../../../input/input.types";
import type { DetectedCalendarEvent } from "../../calendar-events.types";

/**
 * Runs the detection pipeline, the default way to run caelundas. Reads observer coordinates and date range from environment variables, detects and upserts events into Postgres, and refreshes the read model.
 */
@Command({
  aliases: ["caelundas"],
  description: "Run the caelundas command",
  name: "detect-events",
})
@Injectable()
export class DetectEventsCommand extends CommandRunner {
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
    this.logger.setContext(DetectEventsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Stores the moments a span starts or ends on, and the stations, again, tagged
   * as boundaries: they were stored before the spans existed.
   */
  private async storeBoundaries(
    perfectiveEvents: readonly DetectedCalendarEvent[],
    progressiveEvents: readonly DetectedCalendarEvent[],
    store: (events: DetectedCalendarEvent[]) => Promise<void>,
  ): Promise<void> {
    const boundaryEvents = this.progressiveEventsService.tagSpanBoundaries(
      perfectiveEvents,
      progressiveEvents,
    );
    this.logger.info("🏷️ Tagged span boundaries", undefined, {
      count: boundaryEvents.length,
    });
    await this.storeInChunks(boundaryEvents, store);
  }

  /** Stores each day's perfective events as detected, returning them all. */
  private async storeByDay(
    input: Input,
    store: (events: DetectedCalendarEvent[]) => Promise<void>,
  ): Promise<DetectedCalendarEvent[]> {
    const perfectiveEvents: DetectedCalendarEvent[] = [];
    for (const dayEvents of this.perfectiveEventsService.detectByDay(input)) {
      perfectiveEvents.push(...dayEvents);
      await store(dayEvents);
    }

    return perfectiveEvents;
  }

  /** Stores the events a chunk of `PROGRESSIVE_CHUNK_SIZE` at a time. */
  private async storeInChunks(
    events: readonly DetectedCalendarEvent[],
    store: (events: DetectedCalendarEvent[]) => Promise<void>,
  ): Promise<void> {
    for (
      let offset = 0;
      offset < events.length;
      offset += PROGRESSIVE_CHUNK_SIZE
    ) {
      await store(events.slice(offset, offset + PROGRESSIVE_CHUNK_SIZE));
    }
  }

  /**
   * Runs the calendar pipeline: stores the perfective events a day at a time
   * as each is detected, then the progressive events in chunks, then refreshes
   * the tag trees once.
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
        refreshTagTrees: false,
      });

    const perfectiveEvents = await this.storeByDay(input, store);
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
    await this.storeInChunks(progressiveEvents, store);
    await this.storeBoundaries(perfectiveEvents, progressiveEvents, store);
    await this.calendarEventsService.seedKnownTags();
    await this.calendarEventsService.refreshTagTrees();

    this.logger.info("🏁 Completed a caelundas run", undefined, {
      detectedEvents: perfectiveEvents.length + progressiveEvents.length,
    });
  }
}
