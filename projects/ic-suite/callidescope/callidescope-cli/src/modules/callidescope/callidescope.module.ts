import {
  RunModule,
  CallidescopeModule as TraceModule,
} from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { ReportFindingsModule } from "@callidescope/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CallidescopeCommand } from "./callidescope.command";

/**
 * NestJS module that wires the callidescope command over the run.
 */
@Module({
  controllers: [],
  exports: [CallidescopeCommand],
  imports: [
    ConfigurationModule,
    LoggerModule,
    ReportFindingsModule,
    RunModule,
    TraceModule,
  ],
  providers: [CallidescopeCommand],
})
export class CallidescopeModule {}
