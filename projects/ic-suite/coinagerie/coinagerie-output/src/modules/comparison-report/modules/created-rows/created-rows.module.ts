import { Module } from "@nestjs/common";

import { CreatedRowsService } from "./created-rows.service";

/**
 * Created rows module: lists the created words of a report.
 */
@Module({
  controllers: [],
  exports: [CreatedRowsService],
  imports: [],
  providers: [CreatedRowsService],
})
export class CreatedRowsModule {}
