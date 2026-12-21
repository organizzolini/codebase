import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { DrawRecordModule } from "../draw-record/draw-record.module";

import { DrawCodeService } from "./draw-code.service";

/**
 * NestJS module providing DrawCodeService. Exports {@link DrawCodeService}.
 */
@Module({
  controllers: [],
  exports: [DrawCodeService],
  imports: [DrawRecordModule, MeanderawDatabaseModule],
  providers: [DrawCodeService],
})
export class DrawCodeModule {}
