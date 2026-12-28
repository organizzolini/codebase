import { Module } from "@nestjs/common";

import { WorkspaceProjectModule } from "@codebase/processes";

import { OptionsModule } from "../options/options.module";

import { TargetsModule } from "./modules/targets/targets.module";
import { PluginService } from "./plugin.service";

/** Provides target inference. */
@Module({
  controllers: [],
  exports: [PluginService],
  imports: [OptionsModule, TargetsModule, WorkspaceProjectModule],
  providers: [PluginService],
})
export class PluginModule {}
