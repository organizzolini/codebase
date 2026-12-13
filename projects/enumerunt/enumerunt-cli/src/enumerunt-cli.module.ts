import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./enumerunt-cli.constants";
import { IngestModule } from "./modules/ingest/ingest.module";

/**
 * Root NestJS application module, named for the project: `EnumeruntCliModule`.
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
  ],
})
export class EnumeruntCliModule {}
