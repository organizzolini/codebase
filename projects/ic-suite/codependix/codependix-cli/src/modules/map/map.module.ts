import { RunModule } from "@codependix/core";
import { ConfigurationModule } from "@codependix/input";
import { ReportingModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { MapCommand } from "./map.command";

/** Wires the codependix CLI command together with its collaborators. */
@Module({
  controllers: [],
  exports: [MapCommand],
  imports: [ConfigurationModule, ReportingModule, RunModule],
  providers: [MapCommand],
})
export class MapModule {}
