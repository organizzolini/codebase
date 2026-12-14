import { RunModule } from "@codependix/core";
import { ConfigurationModule } from "@codependix/input";
import { ReportingModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { PathCommand } from "./path.command";

/** Wires the codependix path CLI command together with its collaborators. */
@Module({
  controllers: [],
  exports: [PathCommand],
  imports: [ConfigurationModule, ReportingModule, RunModule],
  providers: [PathCommand],
})
export class PathModule {}
