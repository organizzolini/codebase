import { RunModule } from "@coinagerie/core";
import { Module } from "@nestjs/common";

import { CompareTaskModule } from "./modules/compare-task/compare-task.module";
import { MeasureTaskModule } from "./modules/measure-task/measure-task.module";
import { PluginModule } from "./modules/plugin/plugin.module";

/**
 * Root module of the plugin's application context.
 *
 * Built once per process and cached — the Nx daemon is long-lived, so paying
 * for a NestJS context on every inference would make this plugin the slowest
 * thing in the graph.
 */
@Module({
  controllers: [],
  exports: [CompareTaskModule, MeasureTaskModule, PluginModule, RunModule],
  imports: [CompareTaskModule, MeasureTaskModule, PluginModule, RunModule],
  providers: [],
})
export class MainModule {}
