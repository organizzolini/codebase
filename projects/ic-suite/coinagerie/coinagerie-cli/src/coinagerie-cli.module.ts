import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./coinagerie-cli.constants";
import { BatchModule } from "./modules/batch/batch.module";
import { CollectModule } from "./modules/collect/collect.module";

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
    BatchModule,
    CollectModule,
  ],
})
export class CoinagerieCliModule {}
