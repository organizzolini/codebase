import { Module } from "@nestjs/common";

import { InferenceModule } from "@codebase/inference";

import { MODEL } from "./model.constants";
import { ModelService } from "./model.service";

/**
 * Binds the model contract to OpenRouter through the shared inference module.
 * `OPENROUTER_EMBEDDING_MODEL` is read on first use, not at boot.
 */
@Module({
  controllers: [],
  exports: [ModelService, MODEL],
  imports: [InferenceModule],
  providers: [ModelService, { provide: MODEL, useExisting: ModelService }],
})
export class ModelModule {}
