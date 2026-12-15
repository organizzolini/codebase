import { Module } from "@nestjs/common";

import { ReviewDocumentService } from "./review-document.service";

/**
 * Registers the review document reader, which only parses text, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ReviewDocumentService],
  imports: [],
  providers: [ReviewDocumentService],
})
export class ReviewDocumentModule {}
