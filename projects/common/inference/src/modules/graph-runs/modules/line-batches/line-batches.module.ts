import { Module } from "@nestjs/common";

import { LineBatchesService } from "./line-batches.service";

/** Line batches module: reads a file a batch of lines at a time. */
@Module({
  controllers: [],
  exports: [LineBatchesService],
  imports: [],
  providers: [LineBatchesService],
})
export class LineBatchesModule {}
