import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";
import { SempientorCoreModule } from "@codebase/sempientor-core";
// Kept: the CLI depends on sempientor-db directly, though sempientor-core re-imports it.
import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { environmentSchema } from "./sempientor-cli.constants";

/**
 * Root NestJS application module, named for the project: `SempientorCliModule`.
 * Each command will own a module that imports what it needs; this one
 * registers the shared pieces and the `sempientor` database connection.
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
    SempientorDatabaseModule,
    SempientorCoreModule,
  ],
})
export class SempientorCliModule {}
