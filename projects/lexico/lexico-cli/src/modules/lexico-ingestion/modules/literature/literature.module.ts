import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Author, LexicoDatabaseModule, Text, Word } from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";

import { IngestionRunModule } from "../../../ingestion-run/ingestion-run.module";
import { LibraryTextsModule } from "../../../library/modules/library-texts/library-texts.module";
import { IngestionOptionsModule } from "../ingestion-options/ingestion-options.module";
import { LexemeFrequencyModule } from "../lexeme-frequency/lexeme-frequency.module";

import { LiteratureCommand } from "./literature.command";
import { LiteratureService } from "./literature.service";
import { LiteratureAttributesModule } from "./modules/literature-attributes/literature-attributes.module";
import { LiteratureAuthorEraModule } from "./modules/literature-author-era/literature-author-era.module";
import { LiteratureLineParsingModule } from "./modules/literature-line-parsing/literature-line-parsing.module";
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
    LibraryTextsModule,
    TypeOrmModule.forFeature([Author, Text, Word]),
    LiteratureAttributesModule,
    LiteratureAuthorEraModule,
    LiteratureLineParsingModule,
    LiteratureTextIngestionModule,
    LiteratureWordLinkingModule,
    LoggerModule,
    IngestionRunModule,
  ],
  providers: [LiteratureCommand, LiteratureService],
})
export class LiteratureModule {}
