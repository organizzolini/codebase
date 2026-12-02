import { Module } from "@nestjs/common";

import { DatabaseModule } from "@codebase/affirmancy-db";
import { InferenceModule } from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";

import { PromptModule } from "../prompt/prompt.module";
import { ResearchGraphModule } from "../research-graph/research-graph.module";
import { ResearchModule } from "../research/research.module";

import { AFFIRMATION_RETRY_DELAY } from "./affirmation-graph.constants";
import { AffirmationGraphService } from "./affirmation-graph.service";
import { sleep } from "./affirmation-graph.utilities";

/**
 * Owns the graph that researches a subject, writes its reference document and
 * a validated set of affirmations for each grammatical combination, and the
 * run that stores what the graph made. The wait between attempts is provided
 * under `AFFIRMATION_RETRY_DELAY`, a real sleep unless a test replaces it.
 */
@Module({
  controllers: [],
  exports: [AffirmationGraphService],
  imports: [
    DatabaseModule,
    InferenceModule,
    LoggerModule,
    PromptModule,
    ResearchGraphModule,
    ResearchModule,
  ],
  providers: [
    AffirmationGraphService,
    { provide: AFFIRMATION_RETRY_DELAY, useValue: sleep },
  ],
})
export class AffirmationGraphModule {}
