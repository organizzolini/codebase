import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./codependix-cli.constants";
import { MapModule } from "./modules/map/map.module";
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
    MapModule,
    PathModule,
  ],
})
export class CodependixCliModule {}
