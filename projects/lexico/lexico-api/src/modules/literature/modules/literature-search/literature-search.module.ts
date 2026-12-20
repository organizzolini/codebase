import { Module } from "@nestjs/common";

import { PaginationModule } from "../../../pagination/pagination.module";
import { AuthorsModule } from "../authors/authors.module";
import { LinesModule } from "../lines/lines.module";
import { TextsModule } from "../texts/texts.module";

import { LiteratureSearchService } from "./literature-search.service";

/** Provides aggregated search across authors, texts, and lines. */
@Module({
  controllers: [],
  exports: [LiteratureSearchService],
  imports: [AuthorsModule, LinesModule, PaginationModule, TextsModule],
  providers: [LiteratureSearchService],
})
export class LiteratureSearchModule {}
