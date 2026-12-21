import { ConfigurationModule } from "@codependix/input";
import { BoundaryReportModule } from "@codependix/output";
import { Module } from "@nestjs/common";

import { PluginModule } from "../plugin/plugin.module";

import { GateService } from "./gate.service";

/** Provides the preparation and judging of the run behind the gate executor. */
@Module({
  controllers: [],
  exports: [GateService],
  imports: [BoundaryReportModule, ConfigurationModule, PluginModule],
  providers: [GateService],
})
export class GateModule {}
