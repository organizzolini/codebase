import { Module } from "@nestjs/common";

import { InferenceModule } from "@codebase/inference";
import { QueryEmbedding, TypeOrmModule } from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";

import { MacronsModule } from "../search/modules/macrons/macrons.module";

import { MeaningService } from "./meaning.service";

/**
 * Searches lemmas by meaning, with the vectors stored for their translations.
 */
@Module({
  controllers: [],
  exports: [MeaningService],
  imports: [
    InferenceModule,
    LoggerModule,
    MacronsModule,
    TypeOrmModule.forFeature([QueryEmbedding]),
  ],
  providers: [MeaningService],
})
export class MeaningModule {}
