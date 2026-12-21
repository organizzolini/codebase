import { Module } from "@nestjs/common";

import { ValidationDeduplicationService } from "./validation-deduplication.service";

/**
 * Collapses findings of overlapping instances into one report.
 */
@Module({
  controllers: [],
  exports: [ValidationDeduplicationService],
  imports: [],
  providers: [ValidationDeduplicationService],
})
export class ValidationDeduplicationModule {}
