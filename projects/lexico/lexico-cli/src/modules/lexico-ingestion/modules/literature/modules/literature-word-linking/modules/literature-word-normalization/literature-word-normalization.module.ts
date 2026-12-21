import { Module } from "@nestjs/common";

import { LiteratureWordNormalizationService } from "./literature-word-normalization.service";

/**
 * Module for the spelling normalization literature words are matched by.
 */
@Module({
  controllers: [],
  exports: [LiteratureWordNormalizationService],
  imports: [],
  providers: [LiteratureWordNormalizationService],
})
export class LiteratureWordNormalizationModule {}
