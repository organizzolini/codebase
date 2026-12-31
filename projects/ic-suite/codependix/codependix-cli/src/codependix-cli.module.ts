import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { CodependixCliCommand } from "./codependix-cli.command";
import { CompareModule } from "./modules/compare/compare.module";
import { MeasureModule } from "./modules/measure/measure.module";
import { PathModule } from "./modules/path/path.module";

/**
 * Root NestJS application module, named for the project: `CodependixCliModule`.
 */
@Module({
  imports: [
    DiscoveryModule,
    LoggerModule,
    CompareModule,
    MeasureModule,
    PathModule,
  ],
  providers: [CodependixCliCommand],
})
export class CodependixCliModule {}
