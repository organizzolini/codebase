import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CalendarEventsModule } from "../calendar-events/calendar-events.module";

import { RefreshMetricsCommand } from "./refresh-metrics.command";

/**
 * Registers the `refresh-metrics` command, which refreshes the metrics tag
 * sets and facts of the caelundas database.
 */
@Module({
  controllers: [],
  exports: [RefreshMetricsCommand],
  imports: [LoggerModule, CalendarEventsModule],
  providers: [RefreshMetricsCommand],
})
export class RefreshMetricsModule {}
