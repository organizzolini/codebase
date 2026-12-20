import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SynchronizationService } from "../../synchronization.service";

import { ConventionalConfigCommand } from "./conventional-config.command";
import { ConventionalConfigService } from "./conventional-config.service";
import { ConventionalConfigIoModule } from "./modules/conventional-config-io/conventional-config-io.module";
import { ConventionalConfigValidatorsModule } from "./modules/conventional-config-validators/conventional-config-validators.module";

/**
 * Module for the conventional-config sync workflow.
 * Provides all services required to check and write conventional commit configuration files.
 */
@Module({
  controllers: [],
  exports: [ConventionalConfigCommand, ConventionalConfigService],
  imports: [
    ConventionalConfigIoModule,
    ConventionalConfigValidatorsModule,
    LoggerModule,
  ],
  providers: [
    ConventionalConfigCommand,
    ConventionalConfigService,
    SynchronizationService,
  ],
})
export class ConventionalConfigModule {}
