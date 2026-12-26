import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { GeneratorModule } from "./modules/generator/generator.module";
import { BootstrapModule } from "./modules/generator/modules/bootstrap/bootstrap.module";
import { PluginModule } from "./modules/plugin/plugin.module";

/**
 * Root module of the plugin's application context.
 *
 * Built once per process and cached — the Nx daemon is long-lived, so paying
 * for a NestJS context on every generator invocation would make the plugin the
 * slowest thing in the graph.
 */
@Module({
  controllers: [],
  exports: [BootstrapModule, GeneratorModule, PluginModule],
  imports: [BootstrapModule, GeneratorModule, LoggerModule, PluginModule],
  providers: [],
})
export class MainModule {}
