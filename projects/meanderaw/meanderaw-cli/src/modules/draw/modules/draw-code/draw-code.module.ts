import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { CharacteristicsModule } from "../../../characteristics/characteristics.module";
import { TagsModule } from "../../../tags/tags.module";
import { DrawRecordModule } from "../draw-record/draw-record.module";
import { DrawWriteModule } from "../draw-write/draw-write.module";
import { PatternsModule } from "../patterns/patterns.module";

import { DrawCodeService } from "./draw-code.service";

/**
 * NestJS module providing DrawCodeService. Exports {@link DrawCodeService}.
 */
@Module({
  controllers: [],
  exports: [DrawCodeService],
  imports: [
    CharacteristicsModule,
    DrawRecordModule,
    DrawWriteModule,
    MeanderawDatabaseModule,
    PatternsModule,
    TagsModule,
  ],
  providers: [DrawCodeService],
})
export class DrawCodeModule {}
