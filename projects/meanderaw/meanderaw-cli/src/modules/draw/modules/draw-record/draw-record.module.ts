import { Module } from "@nestjs/common";

import { CodeModule } from "@codebase/meanderaw-core";

import { AttributesModule } from "../../../attributes/attributes.module";

import { DrawRecordService } from "./draw-record.service";

/**
 * NestJS module providing DrawRecordService. Exports {@link DrawRecordService}.
 */
@Module({
  controllers: [],
  exports: [DrawRecordService],
  imports: [AttributesModule, CodeModule],
  providers: [DrawRecordService],
})
export class DrawRecordModule {}
