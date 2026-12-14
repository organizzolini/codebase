import { InstanceDiscoveryModule } from "@conformetry/core";
import { ConfigurationModule } from "@conformetry/input";
import { InventoryModule } from "@conformetry/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { TemplatesCommand } from "./templates.command";

/**
 * Provides the templates command.
 */
@Module({
  controllers: [],
  exports: [TemplatesCommand],
  imports: [
    ConfigurationModule,
    InstanceDiscoveryModule,
    InventoryModule,
    LoggerModule,
  ],
  providers: [TemplatesCommand],
})
export class TemplatesModule {}
