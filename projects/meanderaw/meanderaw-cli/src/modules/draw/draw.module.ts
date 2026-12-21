import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import { LoggerModule } from "@codebase/observability";

import { CharacteristicsModule } from "../characteristics/characteristics.module";

import { DrawCommand } from "./draw.command";
import { DrawCodeModule } from "./modules/draw-code/draw-code.module";
import { DrawRunModule } from "./modules/draw-run/draw-run.module";

/**
 * Registers the `draw` command and its two execution services: the full draw
 * run and `--code` persistence.
 */
@Module({
  controllers: [],
  exports: [DrawCommand],
  imports: [
    CharacteristicsModule,
    DrawCodeModule,
    DrawRunModule,
    LoggerModule,
    MeanderawDatabaseModule,
  ],
  providers: [DrawCommand],
})
export class DrawModule {}
