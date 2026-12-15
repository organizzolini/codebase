import {
  CallablesModule,
  CallidescopeModule as RunModule,
} from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import {
  OutputJsonModule,
  ReportFindingsModule,
  ReportModule,
  WriteDestinationsModule,
} from "@callidescope/output";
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
    CallablesModule,
    ConfigurationModule,
    LoggerModule,
    OutputJsonModule,
    ReportFindingsModule,
    ReportModule,
    RunModule,
    WriteDestinationsModule,
  ],
  providers: [CallidescopeCommand],
})
export class CallidescopeModule {}
