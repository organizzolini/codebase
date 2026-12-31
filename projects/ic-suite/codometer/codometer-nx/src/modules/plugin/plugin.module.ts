import { Module } from "@nestjs/common";

import { WorkspaceProjectModule } from "@codebase/processes";

import { OptionsModule } from "../options/options.module";

import { ComparedProjectsModule } from "./modules/compared-projects/compared-projects.module";
import { TargetsModule } from "./modules/targets/targets.module";
import { PluginService } from "./plugin.service";

/** Provides target inference. */
@Module({
  controllers: [],
  exports: [PluginService],
  imports: [
    ComparedProjectsModule,
    OptionsModule,
    TargetsModule,
    WorkspaceProjectModule,
  ],
  providers: [PluginService],
})
export class PluginModule {}
