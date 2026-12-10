import { Module } from "@nestjs/common";

import { AssayCandidatesModule } from "../../assay-candidates.module";
import { AttestCandidatesModule } from "../attest-candidates/attest-candidates.module";
import { BlockMeaningModule } from "../block-meaning/block-meaning.module";

import { AssaySurveyService } from "./assay-survey.service";

/**
 * Registers the survey assay over form blocking, attestation and meaning
 * blocking; only the last reaches the model, which binds on first use.
 */
@Module({
  controllers: [],
  exports: [AssaySurveyService],
  imports: [AssayCandidatesModule, AttestCandidatesModule, BlockMeaningModule],
  providers: [AssaySurveyService],
})
export class AssaySurveyModule {}
