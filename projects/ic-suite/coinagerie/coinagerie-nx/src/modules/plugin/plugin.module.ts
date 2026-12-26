import { Module } from "@nestjs/common";

import { OptionsModule } from "../options/options.module";

import { TargetsModule } from "./modules/targets/targets.module";
import { PluginService } from "./plugin.service";

/** Provides target inference. */
@Module({
  controllers: [],
  exports: [PluginService],
  imports: [OptionsModule, TargetsModule],
  providers: [PluginService],
})
export class PluginModule {}
