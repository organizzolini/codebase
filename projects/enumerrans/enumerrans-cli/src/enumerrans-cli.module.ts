import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";
import { PostgresqlSyncModule } from "@codebase/persistence";

import { environmentSchema } from "./enumerrans-cli.constants";
import { IngestModule } from "./modules/ingest/ingest.module";

/**
 * Root NestJS application module, named for the project: `EnumerransCliModule`.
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
    IngestModule,
    LoggerModule,
    PostgresqlSyncModule,
  ],
})
export class EnumerransCliModule {}
