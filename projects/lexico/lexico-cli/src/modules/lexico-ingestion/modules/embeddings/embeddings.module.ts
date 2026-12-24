import { Module } from "@nestjs/common";

import { InferenceModule } from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";

import { EmbeddingsCommand } from "./embeddings.command";
import { EmbeddingsService } from "./embeddings.service";

/**
 * Embeds each lemma's translations, for searching the dictionary by meaning.
 */
@Module({
  controllers: [],
  exports: [EmbeddingsCommand, EmbeddingsService],
  imports: [InferenceModule, LoggerModule],
  providers: [EmbeddingsCommand, EmbeddingsService],
})
export class EmbeddingsModule {}
