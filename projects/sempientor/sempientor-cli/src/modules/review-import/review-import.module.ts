import { Module } from "@nestjs/common";

import { SempientorImportReviewModule } from "@codebase/sempientor-core";

import { ReviewImportCommand } from "./review-import.command";

/**
 * Registers the `review-import` command over the import service, which only
 * reads a file and writes the database and needs no hosted model.
 */
@Module({
  controllers: [],
  exports: [ReviewImportCommand],
  imports: [SempientorImportReviewModule],
  providers: [ReviewImportCommand],
})
export class ReviewImportModule {}
