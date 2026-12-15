import { RunModule } from "@conformetry/core";
import { ConfigurationModule } from "@conformetry/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { InstancesCommand } from "./instances.command";

/**
 * Provides the instances command.
 */
@Module({
  controllers: [],
  exports: [InstancesCommand],
  imports: [ConfigurationModule, LoggerModule, RunModule],
  providers: [InstancesCommand],
})
export class InstancesModule {}
