import { Module } from "@nestjs/common";

import { ReduceDomainModule } from "./modules/reduce-domain/reduce-domain.module";
import { SurveySemanticService } from "./survey-semantic.service";

/**
 * Registers the semantic survey over the reduce domain service. It reads the
 * embedded senses and writes candidates, and it calls no hosted model.
 */
@Module({
  controllers: [],
  exports: [SurveySemanticService],
  imports: [ReduceDomainModule],
  providers: [SurveySemanticService],
})
export class SurveySemanticModule {}
