import { Module } from "@nestjs/common";

import { CodeModule } from "@codebase/meanderaw-core";

import { CharacteristicsModule } from "../../../characteristics/characteristics.module";

import { DrawRecordService } from "./draw-record.service";

/**
 * NestJS module providing DrawRecordService. Exports {@link DrawRecordService}.
 */
@Module({
  controllers: [],
  exports: [DrawRecordService],
  imports: [CharacteristicsModule, CodeModule],
  providers: [DrawRecordService],
})
export class DrawRecordModule {}
