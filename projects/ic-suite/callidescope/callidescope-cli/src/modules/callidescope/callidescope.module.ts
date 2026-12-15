import {
  CallablesModule,
  ClassesModule,
  EdgesModule,
  EntriesModule,
  GraphModule,
  ProgramModule,
  ReportBuilderModule,
  WorkspaceModule,
} from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import {
  OutputJsonModule,
  OutputMarkdownModule,
  ProjectReportsModule,
  ReportFindingsModule,
  ReportModule,
  WriteDestinationsModule,
} from "@callidescope/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CallidescopeCommand } from "./callidescope.command";
import { CallidescopeService } from "./callidescope.service";

/**
 * NestJS module that wires the callidescope command and its analysis services.
 */
@Module({
  controllers: [],
  exports: [CallidescopeCommand, CallidescopeService],
  imports: [
    CallablesModule,
    ConfigurationModule,
    EdgesModule,
    EntriesModule,
    GraphModule,
    ClassesModule,
    LoggerModule,
    OutputJsonModule,
    OutputMarkdownModule,
    ProgramModule,
    ProjectReportsModule,
    ReportBuilderModule,
    ReportFindingsModule,
    ReportModule,
    WorkspaceModule,
    WriteDestinationsModule,
  ],
  providers: [CallidescopeCommand, CallidescopeService],
})
export class CallidescopeModule {}
