import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { AddressModule } from "./modules/address/address.module";
import { PluginModule } from "./modules/plugin/plugin.module";
import { ScopeModule } from "./modules/scope/scope.module";

/**
 * Root module of the plugin's application context.
 *
 * Built once per process and cached — the Nx daemon is long-lived, so paying
 * for a NestJS context on every inference or executor invocation would make
 * this plugin the slowest thing in the graph.
 */
@Module({
  controllers: [],
  exports: [AddressModule, PluginModule, ScopeModule],
  imports: [AddressModule, LoggerModule, PluginModule, ScopeModule],
  providers: [],
})
export class MainModule {}
