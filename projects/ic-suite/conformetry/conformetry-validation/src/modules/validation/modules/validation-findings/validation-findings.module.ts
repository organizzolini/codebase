import { Module } from "@nestjs/common";

import { ValidationFindingsService } from "./validation-findings.service";

/**
 * Reads the findings a validation run reports.
 */
@Module({
  controllers: [],
  exports: [ValidationFindingsService],
  imports: [],
  providers: [ValidationFindingsService],
})
export class ValidationFindingsModule {}
