import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { LibraryText } from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";

import { IngestionRunModule } from "../../../ingestion-run/ingestion-run.module";
import { StoredTextModule } from "../../../stored-text/stored-text.module";

import { LibraryTextsService } from "./library-texts.service";

/**
 * Keeps the cleaned texts of every library source.
 */
@Module({
  controllers: [],
  exports: [LibraryTextsService],
  imports: [
    TypeOrmModule.forFeature([LibraryText]),
    LoggerModule,
    StoredTextModule,
    IngestionRunModule,
  ],
  providers: [LibraryTextsService],
})
export class LibraryTextsModule {}
