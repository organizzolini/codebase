import { ChangesModule, ComparisonModule, RunModule } from "@codometer/core";
import { Module } from "@nestjs/common";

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
  exports: [ChangesModule, ComparisonModule, PluginModule, RunModule],
  imports: [ChangesModule, ComparisonModule, PluginModule, RunModule],
  providers: [],
})
export class MainModule {}
