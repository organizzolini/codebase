import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { LibrarySource } from "@codebase/lexico-db";

import { StoredTextModule } from "../../../stored-text/stored-text.module";

import { LibrarySourcesService } from "./library-sources.service";

/**
 * Keeps the files scraped from the library sources.
 */
@Module({
  controllers: [],
  exports: [LibrarySourcesService],
  imports: [TypeOrmModule.forFeature([LibrarySource]), StoredTextModule],
  providers: [LibrarySourcesService],
})
export class LibrarySourcesModule {}
