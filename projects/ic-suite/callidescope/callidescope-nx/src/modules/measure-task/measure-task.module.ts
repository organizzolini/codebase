import { Module } from "@nestjs/common";

import { OptionsModule } from "../options/options.module";
import { PublishModule } from "../plugin/modules/publish/publish.module";
import { PluginModule } from "../plugin/plugin.module";
import { ScopeModule } from "../scope/scope.module";

import { MeasureTaskService } from "./measure-task.service";

/** Provides one run of the measure executor. */
@Module({
  controllers: [],
  exports: [MeasureTaskService],
  imports: [OptionsModule, PluginModule, PublishModule, ScopeModule],
  providers: [MeasureTaskService],
})
export class MeasureTaskModule {}
