import { Module } from "@nestjs/common";

import { SectionBudgetService } from "./section-budget.service";

/**
 * Fits the section of what a branch changed within a character limit.
 */
@Module({
  controllers: [],
  exports: [SectionBudgetService],
  imports: [],
  providers: [SectionBudgetService],
})
export class SectionBudgetModule {}
