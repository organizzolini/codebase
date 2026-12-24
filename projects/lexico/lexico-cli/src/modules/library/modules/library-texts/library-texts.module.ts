import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { LibraryText } from "@codebase/lexico-db";
import { LoggerModule } from "@codebase/observability";

import { StoredTextModule } from "../../../stored-text/stored-text.module";
import { LibrarySourcesModule } from "../library-sources/library-sources.module";

import { LibraryTextsService } from "./library-texts.service";

/**
 * Keeps the cleaned texts of every library source.
 */
@Module({
  controllers: [],
  exports: [LibraryTextsService],
  imports: [
    TypeOrmModule.forFeature([LibraryText]),
    LibrarySourcesModule,
    LoggerModule,
    StoredTextModule,
  ],
  providers: [LibraryTextsService],
})
export class LibraryTextsModule {}
