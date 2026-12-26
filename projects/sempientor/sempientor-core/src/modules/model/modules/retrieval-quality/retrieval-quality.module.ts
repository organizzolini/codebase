import { Module } from "@nestjs/common";

import { VectorsModule } from "../../../embed-senses/modules/vectors/vectors.module";
import { ModelModule } from "../../model.module";

import { RetrievalQualityService } from "./retrieval-quality.service";

/**
 * Registers the retrieval quality service over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [RetrievalQualityService],
  imports: [ModelModule, VectorsModule],
  providers: [RetrievalQualityService],
})
export class RetrievalQualityModule {}
