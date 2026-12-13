import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { environmentSchema } from "./enumerunt-cli.constants";
import { LoggerModule } from "@codebase/observability";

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
    LoggerModule,
  ],
})
export class EnumeruntCliModule {}
