import { Module } from "@nestjs/common";

import { RecordCoinagesModule } from "../record-coinages/record-coinages.module";

import { ImportReviewService } from "./import-review.service";
import { ReviewDocumentModule } from "./modules/review-document/review-document.module";

/**
 * Registers the review import, which reads a marked-up review file and writes
 * the database, recording coinages through the coinages service. It never
 * calls a model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ImportReviewService],
  imports: [RecordCoinagesModule, ReviewDocumentModule],
  providers: [ImportReviewService],
})
export class ImportReviewModule {}
