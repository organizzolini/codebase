import { Module } from "@nestjs/common";

import { ImportReviewService } from "./import-review.service";

/**
 * Registers the review import, which reads a marked-up review file and writes
 * the decisions onto its readings. It never calls a model, so it needs no
 * configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ImportReviewService],
  imports: [],
  providers: [ImportReviewService],
})
export class ImportReviewModule {}
