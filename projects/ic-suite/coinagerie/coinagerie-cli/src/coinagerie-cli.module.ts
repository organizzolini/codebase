import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { CoinagerieCliCommand } from "./coinagerie-cli.command";
import { CompareModule } from "./modules/compare/compare.module";
import { MeasureModule } from "./modules/measure/measure.module";

/**
 * Root NestJS application module, named for the project: `CoinagerieCliModule`.
 */
@Module({
  imports: [DiscoveryModule, LoggerModule, CompareModule, MeasureModule],
  providers: [CoinagerieCliCommand],
})
export class CoinagerieCliModule {}
