import { ScoringModule } from "@conformetry/languages";
import { Module } from "@nestjs/common";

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
