import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";
import { PostgresqlSyncModule } from "@codebase/persistence";

import { environmentSchema } from "./lexico-cli.constants";
import { LexicoIngestionModule } from "./modules/lexico-ingestion/lexico-ingestion.module";

/**
 * Root NestJS application module.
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
    LexicoIngestionModule,
    PostgresqlSyncModule,
  ],
})
export class MainModule {}
