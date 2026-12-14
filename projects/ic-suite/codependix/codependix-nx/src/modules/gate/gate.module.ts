import { ConfigurationModule } from "@codependix/input";
import { Module } from "@nestjs/common";

import { PluginModule } from "../plugin/plugin.module";

import { GateService } from "./gate.service";

/** Provides the run behind the gate executor. */
@Module({
  controllers: [],
  exports: [GateService],
  imports: [ConfigurationModule, PluginModule],
  providers: [GateService],
})
export class GateModule {}
