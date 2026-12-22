import { Module } from "@nestjs/common";

import { SkyfieldRowsService } from "./skyfield-rows.service";

/**
 * Builds the skyfield's rows from the text of its source files.
 */
@Module({
  controllers: [],
  exports: [SkyfieldRowsService],
  imports: [],
  providers: [SkyfieldRowsService],
})
export class SkyfieldRowsModule {}
