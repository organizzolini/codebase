import {
  RunModule,
  CallidescopeModule as TraceModule,
} from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { ReportFindingsModule } from "@callidescope/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { MeasureCommand } from "./measure.command";

/**
 * NestJS module that wires the `measure` command over the run.
 */
@Module({
  controllers: [],
  exports: [MeasureCommand],
  imports: [
    ConfigurationModule,
    LoggerModule,
    ReportFindingsModule,
    RunModule,
    TraceModule,
  ],
  providers: [MeasureCommand],
})
export class MeasureModule {}
