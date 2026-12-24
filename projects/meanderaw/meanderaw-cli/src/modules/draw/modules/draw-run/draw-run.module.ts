import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import { LoggerModule } from "@codebase/observability";

import { TagsModule } from "../../../tags/tags.module";
import { DrawWriteModule } from "../draw-write/draw-write.module";
import { PatternsModule } from "../patterns/patterns.module";

import { DrawRunService } from "./draw-run.service";
import { DrawEnumerationModule } from "./modules/draw-enumeration/draw-enumeration.module";

/**
 * Owns the full draw run: enumeration and the historical corpus, their tags,
 * and the pattern views, in one transaction.
 */
@Module({
  controllers: [],
  exports: [DrawRunService],
  imports: [
    DrawEnumerationModule,
    DrawWriteModule,
    LoggerModule,
    MeanderawDatabaseModule,
    PatternsModule,
    TagsModule,
  ],
  providers: [DrawRunService],
})
export class DrawRunModule {}
