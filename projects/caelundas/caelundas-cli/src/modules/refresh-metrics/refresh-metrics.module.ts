import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";
import { LoggerModule } from "@codebase/observability";

import { FactsModule } from "../facts/facts.module";

import { RefreshMetricsCommand } from "./refresh-metrics.command";

/**
 * Registers the `refresh-metrics` command, which refreshes the metrics tag
 * sets and facts of the caelundas database.
 */
@Module({
  controllers: [],
  exports: [RefreshMetricsCommand],
  imports: [LoggerModule, CaelundasDatabaseModule, FactsModule],
  providers: [RefreshMetricsCommand],
})
export class RefreshMetricsModule {}
