import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Lexeme } from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";

import { PronunciationClassifierModule } from "./modules/pronunciation-classifier/pronunciation-classifier.module";
import { PronunciationService } from "./pronunciation.service";

/**
 * Pronunciation parsing and variant classification module.
 *
 * Manages classification of Latin pronunciation phonemes for both
 * Classical and Ecclesiastical traditions, along with Wiktionary IPA integration.
 */
@Module({
  controllers: [],
  exports: [PronunciationService],
  imports: [
    LoggerModule,
    PronunciationClassifierModule,
    TypeOrmModule.forFeature([Lexeme]),
  ],
  providers: [PronunciationService],
})
export class PronunciationModule {}
