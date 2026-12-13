import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { DiscoveryService } from "./discovery.service";
import { IgnoreRulesModule } from "./modules/ignore-rules/ignore-rules.module";

/**
 * NestJS module that discovers and categorizes the files of a codebase.
 */
@Module({
  controllers: [],
  exports: [DiscoveryService],
  imports: [IgnoreRulesModule, LoggerModule],
  providers: [DiscoveryService],
})
export class DiscoveryModule {}
