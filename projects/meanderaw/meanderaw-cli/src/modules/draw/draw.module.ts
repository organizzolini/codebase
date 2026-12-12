import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { CharacteristicsModule } from "../characteristics/characteristics.module";

import { DrawCommand } from "./draw.command";
import { CorpusModule } from "./modules/corpus/corpus.module";
import { DrawCodeModule } from "./modules/draw-code/draw-code.module";
import { DrawEnumerationModule } from "./modules/draw-enumeration/draw-enumeration.module";
import { DrawIndexModule } from "./modules/draw-index/draw-index.module";

/**
 * Registers the `draw` command and the services it runs: enumeration,
 * `--code` persistence, and the index pages. Every import serves one pipeline
 * that decodes, renders, measures, and persists each Code.
 */
@Module({
  controllers: [],
  exports: [DrawCommand],
  imports: [
    CharacteristicsModule,
    CorpusModule,
    DrawCodeModule,
    DrawEnumerationModule,
    DrawIndexModule,
    MeanderawDatabaseModule,
  ],
  providers: [DrawCommand],
})
export class DrawModule {}
