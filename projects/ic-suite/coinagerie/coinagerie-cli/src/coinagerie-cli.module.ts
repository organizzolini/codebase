import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { CoinagerieCliCommand } from "./coinagerie-cli.command";
import { environmentSchema } from "./coinagerie-cli.constants";
import { CompareModule } from "./modules/compare/compare.module";
import { MeasureModule } from "./modules/measure/measure.module";

/**
 * Root NestJS application module, named for the project: `CoinagerieCliModule`.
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
  ],
  providers: [CoinagerieCliCommand],
})
export class CoinagerieCliModule {}
