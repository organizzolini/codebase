import { InstanceDiscoveryModule } from "@conformetry/core";
import { ConfigurationModule } from "@conformetry/input";
import { InventoryModule } from "@conformetry/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { InstancesCommand } from "./instances.command";

/**
 * Provides the instances command.
 */
@Module({
  controllers: [],
  exports: [InstancesCommand],
  imports: [
    ConfigurationModule,
    InstanceDiscoveryModule,
    InventoryModule,
    LoggerModule,
  ],
  providers: [InstancesCommand],
})
export class InstancesModule {}
