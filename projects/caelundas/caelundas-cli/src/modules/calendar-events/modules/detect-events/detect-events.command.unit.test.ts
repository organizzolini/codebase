import { createMock } from "@golevelup/ts-vitest";
import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { EphemerisService } from "../../../ephemeris/ephemeris.service";
import { InputService } from "../../../input/input.service";
import { PerfectiveService } from "../../../perfective/perfective.service";
import { CalendarEventsService } from "../../calendar-events.service";

import { DetectEventsCommand } from "./detect-events.command";
import { PROGRESSIVE_CHUNK_SIZE } from "./detect-events.constants";
import { ProgressiveService } from "./modules/progressive/progressive.service";

import type { Input } from "../../../input/input.types";
import type { DetectedCalendarEvent } from "../../calendar-events.types";

const input: Input = {
  end: moment.utc("2026-02-01T00:00:00Z"),
  latitude: 40.7128,
  longitude: -74.006,
  start: moment.utc("2026-01-01T00:00:00Z"),
  timezone: "America/New_York",
};

function detectedEvent(summary: string, start: string): DetectedCalendarEvent {
  return {
    description: summary,
    end: moment.utc(start),
    start: moment.utc(start),
    summary,
    tags: ["aspects"],
  };
}

describe(DetectEventsCommand, () => {
  const callOrder: string[] = [];
  const calendarEventsService = createMock<CalendarEventsService>();
  const perfectiveService = createMock<PerfectiveService>();
  const progressiveService = createMock<ProgressiveService>();
  const inputService = createMock<InputService>();
  const ephemerisService = createMock<EphemerisService>();
  const testingModuleOptions = {
    providers: [
      { provide: InputService, useValue: inputService },
      { provide: PerfectiveService, useValue: perfectiveService },
      { provide: ProgressiveService, useValue: progressiveService },
      { provide: CalendarEventsService, useValue: calendarEventsService },
      { provide: EphemerisService, useValue: ephemerisService },
    ],
  };
  let command: DetectEventsCommand;

  beforeAll(async () => {
    ({ instance: command } = await buildTestingModule(
      DetectEventsCommand,
      testingModuleOptions,
    ));
  });

  beforeEach(() => {
    callOrder.length = 0;
    vi.clearAllMocks();
    ephemerisService.verifyFiles.mockReset();
    inputService.parse.mockReturnValue(input);
    perfectiveService.detectByDay.mockImplementation(function* detectByDay() {
      callOrder.push("detect");
      yield [detectedEvent("Earlier", "2026-01-10T00:00:00Z")];
      yield [detectedEvent("Later", "2026-01-20T00:00:00Z")];
    });
    progressiveService.detect.mockImplementation(() => {
      callOrder.push("progressive");
      return [detectedEvent("Middle", "2026-01-15T00:00:00Z")];
    });
    calendarEventsService.upsert.mockImplementation(async () => {
      callOrder.push("upsert");
      await Promise.resolve();
    });
    calendarEventsService.seedKnownAttributes.mockImplementation(async () => {
      callOrder.push("seed");
      await Promise.resolve();
    });
    calendarEventsService.refreshAttributeTrees.mockImplementation(async () => {
      callOrder.push("refresh");
      await Promise.resolve();
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DetectEventsCommand,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(DetectEventsCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(DetectEventsCommand, testingModuleOptions);
  });

  describe("run", () => {
    it("verifies the ephemeris files before it reads the input", async () => {
      await command.run();

      expect(ephemerisService.verifyFiles).toHaveBeenCalledWith();
      expect(
        ephemerisService.verifyFiles.mock.invocationCallOrder[0],
      ).toBeLessThan(inputService.parse.mock.invocationCallOrder[0] ?? 0);
    });

    it("stops before any work when the ephemeris files are missing", async () => {
      ephemerisService.verifyFiles.mockImplementationOnce(() => {
        throw new Error("Swiss Ephemeris files are missing");
      });

      await expect(command.run()).rejects.toThrow(
        "Swiss Ephemeris files are missing",
      );
      expect(inputService.parse).not.toHaveBeenCalled();
      expect(perfectiveService.detectByDay).not.toHaveBeenCalled();
      expect(calendarEventsService.upsert).not.toHaveBeenCalled();
    });

    it("stores the perfective events, then the progressive ones, seeds known attributes, then refreshes once", async () => {
      await command.run();

      expect(callOrder).toStrictEqual([
        "detect",
        "upsert",
        "upsert",
        "progressive",
        "upsert",
        "seed",
        "refresh",
      ]);
    });

    it("writes each day's perfective events in their own upsert, without refreshing", async () => {
      await command.run();

      const [first, observer, options] =
        calendarEventsService.upsert.mock.calls[0] ?? [];

      expect(first?.map((event) => event.summary)).toStrictEqual(["Earlier"]);
      expect(
        calendarEventsService.upsert.mock.calls[1]?.[0]?.map(
          (event) => event.summary,
        ),
      ).toStrictEqual(["Later"]);
      expect(observer).toStrictEqual({
        latitude: input.latitude,
        longitude: input.longitude,
        timezone: input.timezone,
      });
      expect(options).toStrictEqual({ refreshAttributeTrees: false });
    });

    it("writes the progressive events in chunks", async () => {
      perfectiveService.detectByDay.mockImplementation(function* none() {
        yield [];
      });
      progressiveService.detect.mockReturnValue(
        Array.from({ length: PROGRESSIVE_CHUNK_SIZE + 1 }, (_, index) =>
          detectedEvent(`Span ${index}`, "2026-01-10T00:00:00Z"),
        ),
      );

      await command.run();

      const sizes = calendarEventsService.upsert.mock.calls.map(
        ([events]) => events.length,
      );

      expect(sizes).toStrictEqual([0, PROGRESSIVE_CHUNK_SIZE, 1]);
    });

    it("stores every progressive event, and every instant a span bounds", async () => {
      const station = detectedEvent("Station", "2026-01-12T00:00:00Z");
      const span = detectedEvent("Retrograde", "2026-01-12T00:00:00Z");
      perfectiveService.detectByDay.mockImplementation(function* days() {
        yield [station];
      });
      progressiveService.detect.mockReturnValue([span]);

      await command.run();

      expect(progressiveService.detect).toHaveBeenCalledWith([station], input);
      expect(calendarEventsService.upsert.mock.calls[0]?.[0]).toStrictEqual([
        station,
      ]);
      expect(calendarEventsService.upsert.mock.calls[1]?.[0]).toStrictEqual([
        span,
      ]);
    });

    it("writes empty batches and still refreshes when nothing is detected", async () => {
      perfectiveService.detectByDay.mockImplementation(function* none() {
        yield [];
      });
      progressiveService.detect.mockReturnValue([]);

      await command.run();

      expect(
        calendarEventsService.refreshAttributeTrees,
      ).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
