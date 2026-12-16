import { Module } from "@nestjs/common";

import {
  Grammar,
  GrammarExample,
  TypeOrmModule,
} from "@codebase/affirmancy-db";
import { InferenceModule } from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";

import { PromptModule } from "../prompt/prompt.module";
import { ResearchGraphModule } from "../research-graph/research-graph.module";

import { AffirmationGraphService } from "./affirmation-graph.service";
import { DistinctnessModule } from "./modules/distinctness/distinctness.module";
import { FacetAssignmentModule } from "./modules/facet-assignment/facet-assignment.module";
import { FacetTurnModule } from "./modules/facet-turn/facet-turn.module";
import { GrammarBranchModule } from "./modules/grammar-branch/grammar-branch.module";

/**
 * Owns the graph that researches a subject, writes its reference document and
 * a validated set of affirmations for each grammar in parallel, saved as
 * checkpoints, and stores the affirmations that passed.
 */
@Module({
  controllers: [],
  exports: [AffirmationGraphService],
  imports: [
    InferenceModule,
    LoggerModule,
    PromptModule,
    DistinctnessModule,
    FacetAssignmentModule,
    FacetTurnModule,
    GrammarBranchModule,
    ResearchGraphModule,
    TypeOrmModule.forFeature([Grammar, GrammarExample]),
  ],
  providers: [AffirmationGraphService],
})
export class AffirmationGraphModule {}
