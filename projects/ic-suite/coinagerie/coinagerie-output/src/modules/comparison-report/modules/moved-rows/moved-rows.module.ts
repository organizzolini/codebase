import { Module } from "@nestjs/common";

import { MovedRowsService } from "./moved-rows.service";

/**
 * Moved rows module: lists the moved words of a report.
 */
@Module({
  controllers: [],
  exports: [MovedRowsService],
  imports: [],
  providers: [MovedRowsService],
})
export class MovedRowsModule {}
