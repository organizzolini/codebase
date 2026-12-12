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

import { LiteratureCommand } from "./literature.command";
import { LiteratureService } from "./literature.service";
import { LiteratureAttributesService } from "./modules/attributes/literature-attributes.service";
import { LiteratureAuthorEraService } from "./modules/author-era/literature-author-era.service";
import { LiteratureWordLinkingModule } from "./modules/literature-word-linking/literature-word-linking.module";
import { LiteratureLibraryScanService } from "./modules/text-ingestion/literature-library-scan.service";
import { LiteratureTextIngestionService } from "./modules/text-ingestion/literature-text-ingestion.service";

/**
 * Module for literature ingestion.
 */
@Module({
  controllers: [],
  exports: [LiteratureCommand, LiteratureService],
  imports: [
    IngestionOptionsModule,
    LexicoDatabaseModule,
    TypeOrmModule.forFeature([Author, Text, Line, Token, Word]),
    LiteratureWordLinkingModule,
    LoggerModule,
    NumeralsModule,
  ],
  providers: [
    LiteratureAttributesService,
    LiteratureAuthorEraService,
    LiteratureCommand,
    LiteratureLibraryScanService,
    LiteratureService,
    LiteratureTextIngestionService,
  ],
})
export class LiteratureModule {}
