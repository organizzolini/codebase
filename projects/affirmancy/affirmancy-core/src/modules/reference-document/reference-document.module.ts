import { Module } from "@nestjs/common";

import { InferenceModule } from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";

import { PromptModule } from "../prompt/prompt.module";
import { ResearchGraphModule } from "../research-graph/research-graph.module";

import { ReferenceDocumentService } from "./reference-document.service";

/**
 * Owns the graph that researches a subject and writes its reference document,
 * saved as checkpoints under one thread.
 */
@Module({
  controllers: [],
  exports: [ReferenceDocumentService],
  imports: [InferenceModule, LoggerModule, PromptModule, ResearchGraphModule],
  providers: [ReferenceDocumentService],
})
export class ReferenceDocumentModule {}
