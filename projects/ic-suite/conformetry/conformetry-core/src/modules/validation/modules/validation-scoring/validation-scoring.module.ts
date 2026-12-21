import { Module } from "@nestjs/common";

import { ScoringModule } from "../../../languages/modules/scoring/scoring.module";

import { ValidationScoringService } from "./validation-scoring.service";

/**
 * Scores instances against their thresholds.
 */
@Module({
  controllers: [],
  exports: [ValidationScoringService],
  imports: [ScoringModule],
  providers: [ValidationScoringService],
})
export class ValidationScoringModule {}
