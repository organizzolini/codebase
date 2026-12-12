import { Module } from "@nestjs/common";

import { SempientorExportCandidatesModule } from "@codebase/sempientor-core";

import { ReviewExportCommand } from "./review-export.command";

/**
 * Registers the `review-export` command over the export service, which only
 * reads the database and needs no hosted model.
 */
@Module({
  controllers: [],
  exports: [ReviewExportCommand],
  imports: [SempientorExportCandidatesModule],
  providers: [ReviewExportCommand],
})
export class ReviewExportModule {}
