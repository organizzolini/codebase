import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Token, Word } from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";

import { LiteratureWordLinkingService } from "./literature-word-linking.service";
import { LiteratureWordNormalizationModule } from "./modules/literature-word-normalization/literature-word-normalization.module";

/**
 * Module for linking literature words to dictionary words.
 */
@Module({
  controllers: [],
  exports: [LiteratureWordLinkingService],
  imports: [
    LiteratureWordNormalizationModule,
    LoggerModule,
    TypeOrmModule.forFeature([Token, Word]),
  ],
  providers: [LiteratureWordLinkingService],
})
export class LiteratureWordLinkingModule {}
