import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CalendarEventsService } from "../../calendar-events.service";

import { RefreshMetricsCommand } from "./refresh-metrics.command";

import type { LoggerServiceContract } from "@codebase/observability";
import type { DeepMocked } from "@golevelup/ts-vitest";

describe(RefreshMetricsCommand, () => {
  const testingModuleOptions = { mocks: [CalendarEventsService] };
  let command: RefreshMetricsCommand;
  let calendarEventsService: DeepMocked<CalendarEventsService>;
  let logger: DeepMocked<LoggerServiceContract>;

  beforeAll(async () => {
    const built = await buildTestingModule(
      RefreshMetricsCommand,
      testingModuleOptions,
    );

    command = built.instance;
    calendarEventsService = built.mock(CalendarEventsService);
    logger = built.logger;
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      RefreshMetricsCommand,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(RefreshMetricsCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(RefreshMetricsCommand, testingModuleOptions);
  });

  it("seeds known tags before refreshing metrics through the calendar events service", async () => {
    await command.run();

    expect(
      calendarEventsService.seedKnownTags,
    ).toHaveBeenCalledExactlyOnceWith();
    expect(
      calendarEventsService.refreshMetrics,
    ).toHaveBeenCalledExactlyOnceWith();
    expect(
      calendarEventsService.seedKnownTags.mock.invocationCallOrder[0],
    ).toBeLessThan(
      calendarEventsService.refreshMetrics.mock.invocationCallOrder[0] ?? 0,
    );
  });

  it("logs how long the refresh took", async () => {
    await command.run();

    expect(logger.info).toHaveBeenCalledWith(
      "🔄 Refreshed the metrics facts",
      undefined,
      { milliseconds: expect.any(Number) as number },
    );
  });
});
