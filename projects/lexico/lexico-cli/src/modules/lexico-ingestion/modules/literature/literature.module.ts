import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import {
  Author,
  LexicoDatabaseModule,
  Line,
  Text,
  Token,
  Word,
} from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";

import { NumeralsModule } from "../../../numerals/numerals.module";
import { IngestionOptionsModule } from "../ingestion-options/ingestion-options.module";
import { LexemeFrequencyModule } from "../lexeme-frequency/lexeme-frequency.module";

import { LiteratureCommand } from "./literature.command";
import { LiteratureService } from "./literature.service";
import { LiteratureAttributesModule } from "./modules/literature-attributes/literature-attributes.module";
import { LiteratureAuthorEraModule } from "./modules/literature-author-era/literature-author-era.module";
import { LiteratureTextIngestionModule } from "./modules/literature-text-ingestion/literature-text-ingestion.module";
import { LiteratureWordLinkingModule } from "./modules/literature-word-linking/literature-word-linking.module";

/**
 * Module for literature ingestion.
 */
@Module({
  controllers: [],
  exports: [LiteratureCommand, LiteratureService],
  imports: [
    IngestionOptionsModule,
    LexemeFrequencyModule,
    LexicoDatabaseModule,
    TypeOrmModule.forFeature([Author, Text, Line, Token, Word]),
    LiteratureAttributesModule,
    LiteratureAuthorEraModule,
    LiteratureTextIngestionModule,
    LiteratureWordLinkingModule,
    LoggerModule,
    NumeralsModule,
  ],
  providers: [LiteratureCommand, LiteratureService],
})
export class LiteratureModule {}
