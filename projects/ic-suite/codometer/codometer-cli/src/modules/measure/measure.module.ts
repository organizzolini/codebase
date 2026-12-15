import { RunModule } from "@codometer/core";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { MeasureCommand } from "./measure.command";

/**
 * NestJS module wiring the measure command to the run.
 *
 * Only wiring. Core resolves, measures, and delivers the run; the command
 * parses its options, logs what the run found, and sets the exit code.
 */
@Module({
  controllers: [],
  exports: [MeasureCommand],
  imports: [LoggerModule, RunModule],
  providers: [MeasureCommand],
})
export class MeasureModule {}
