import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { CodependixCliCommand } from "./codependix-cli.command";
import { environmentSchema } from "./codependix-cli.constants";
import { CompareModule } from "./modules/compare/compare.module";
import { MeasureModule } from "./modules/measure/measure.module";
import { PathModule } from "./modules/path/path.module";

/**
 * Root NestJS application module, named for the project: `CodependixCliModule`.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: "configuration/.env",
      isGlobal: true,
      validate: (config: Record<string, unknown>) =>
        environmentSchema.parse(config),
    }),
    DiscoveryModule,
    LoggerModule,
    CompareModule,
    MeasureModule,
    PathModule,
  ],
  providers: [CodependixCliCommand],
})
export class CodependixCliModule {}
