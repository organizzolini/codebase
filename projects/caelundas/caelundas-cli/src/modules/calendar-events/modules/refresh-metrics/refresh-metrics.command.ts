import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { CalendarEventsService } from "../../calendar-events.service";

/**
 * Refreshes the metrics tag sets and facts by hand, with no ingest. An
 * ingest already does this, so run it after editing the tag tree or the events by other means.
 */
@Command({
  description:
    "Refresh the tag sets and facts the metrics charts and totals read",
  name: "refresh-metrics",
})
@Injectable()
export class RefreshMetricsCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly calendarEventsService: CalendarEventsService,
  ) {
    super();
    this.logger.setContext(RefreshMetricsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Seeds the known tag taxonomy, refreshes the tag sets and facts, and logs how long it took. */
  async run(): Promise<void> {
    const started = Date.now();

    await this.calendarEventsService.seedKnownTags();
    await this.calendarEventsService.refreshMetrics();

    this.logger.info("🔄 Refreshed the metrics facts", undefined, {
      milliseconds: Date.now() - started,
    });
  }
}
