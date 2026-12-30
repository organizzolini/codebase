import { RunModule } from "@codependix/core";
import { ConfigurationModule } from "@codependix/input";
import { ReportingModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { MeasureCommand } from "./measure.command";

/** Wires the codependix CLI command together with its collaborators. */
@Module({
  controllers: [],
  exports: [MeasureCommand],
  imports: [ConfigurationModule, ReportingModule, RunModule],
  providers: [MeasureCommand],
})
export class MeasureModule {}
