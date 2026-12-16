import { Module } from "@nestjs/common";

import { InstanceDiscoveryModule } from "../instance-discovery/instance-discovery.module";
import { LanguagesModule } from "../languages/languages.module";
import { ScoringModule } from "../languages/modules/scoring/scoring.module";

import { FilesModule } from "./modules/files/files.module";
import { RunnerModule } from "./modules/runner/runner.module";
import { ValidationDeduplicationModule } from "./modules/validation-deduplication/validation-deduplication.module";
import { ValidationFindingsModule } from "./modules/validation-findings/validation-findings.module";
import { ValidationScoringModule } from "./modules/validation-scoring/validation-scoring.module";
import { ValidationService } from "./validation.service";

/**
 * Orchestrates a validation run across the languages it resolves.
 *
 * `LanguagesModule` is imported rather than the languages being handed in:
 * every run needs the Fallback, so there was never a run that carried fewer
 * than all of them.
 */
@Module({
  controllers: [],
  exports: [
    InstanceDiscoveryModule,
    FilesModule,
    LanguagesModule,
    RunnerModule,
    ScoringModule,
    ValidationDeduplicationModule,
    ValidationFindingsModule,
    ValidationScoringModule,
    ValidationService,
  ],
  imports: [
    InstanceDiscoveryModule,
    FilesModule,
    LanguagesModule,
    RunnerModule,
    ScoringModule,
    ValidationDeduplicationModule,
    ValidationFindingsModule,
    ValidationScoringModule,
  ],
  providers: [ValidationService],
})
export class ValidationModule {}
