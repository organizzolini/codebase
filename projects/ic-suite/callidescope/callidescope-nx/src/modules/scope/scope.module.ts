import { Module } from "@nestjs/common";

import { OptionsModule } from "../options/options.module";
import { PluginModule } from "../plugin/plugin.module";

import { ScopeService } from "./scope.service";

/** Provides the projects an executor invocation covers. */
@Module({
  controllers: [],
  exports: [ScopeService],
  imports: [OptionsModule, PluginModule],
  providers: [ScopeService],
})
export class ScopeModule {}
