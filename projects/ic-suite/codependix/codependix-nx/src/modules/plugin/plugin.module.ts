import { ConfigurationModule } from "@codependix/input";
import { Module } from "@nestjs/common";

import {
  ConfigurationInputsModule,
  WorkspaceProjectModule,
} from "@codebase/processes";

import { TargetsModule } from "./modules/targets/targets.module";
import { ToolInputsModule } from "./modules/tool-inputs/tool-inputs.module";
import { TsconfigInputsModule } from "./modules/tsconfig-inputs/tsconfig-inputs.module";
import { PluginService } from "./plugin.service";

/** Provides target inference for the plugin's `createNodes`. */
@Module({
  controllers: [],
  exports: [PluginService],
  imports: [
    ConfigurationInputsModule,
    ConfigurationModule,
    TargetsModule,
    ToolInputsModule,
    TsconfigInputsModule,
    WorkspaceProjectModule,
  ],
  providers: [PluginService],
})
export class PluginModule {}
