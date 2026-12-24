import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { DrawingModule, MatrixModule } from "@codebase/meanderaw-core";
import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./meanderaw-cli.constants";
import { AggregateModule } from "./modules/aggregate/aggregate.module";
import { DrawModule } from "./modules/draw/draw.module";
import { PatternsModule } from "./modules/draw/modules/patterns/patterns.module";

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
    AggregateModule,
    DrawModule,
    PatternsModule,
    // 🏛️ Registered even though `DrawModule` already provides the renderer: this keeps
    // the reverse direction, parsing a finished drawing back into Codes, resolvable.
    //
    // Nothing in the draw run reads a drawing; only the historical extraction goes
    // from drawings to the Codes naming them.
    DrawingModule,
    MatrixModule,
  ],
})
export class MainModule {}
