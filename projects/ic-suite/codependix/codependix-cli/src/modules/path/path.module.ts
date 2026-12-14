import { PathQueryModule, RunContextModule } from "@codependix/core";
import { ConfigurationModule } from "@codependix/input";
import { PathReportModule, ReportingModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { PathCommand } from "./path.command";

/** Wires the codependix path CLI command together with its collaborators. */
@Module({
  controllers: [],
  exports: [PathCommand],
  imports: [
    ConfigurationModule,
    PathQueryModule,
    PathReportModule,
    ReportingModule,
    RunContextModule,
  ],
  providers: [PathCommand],
})
export class PathModule {}
