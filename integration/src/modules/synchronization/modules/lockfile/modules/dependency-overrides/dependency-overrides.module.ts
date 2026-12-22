import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { DependencyOverridesCommand } from "./dependency-overrides.command";
import { DependencyOverridesService } from "./dependency-overrides.service";

/** Provides the command that refreshes the advisory overrides. */
@Module({
  controllers: [],
  exports: [DependencyOverridesCommand, DependencyOverridesService],
  imports: [LoggerModule, ProcessesModule],
  providers: [DependencyOverridesCommand, DependencyOverridesService],
})
export class DependencyOverridesModule {}
