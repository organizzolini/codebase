import { Module } from "@nestjs/common";

import { QueryPathsModule } from "@codebase/interface";
import { QuerySqlPaginationModule } from "@codebase/persistence";

import { LibraryRequestsModule } from "../library-requests/library-requests.module";

import { LibraryTextsResolver } from "./library-texts.resolver";
import { LibraryTextsService } from "./library-texts.service";
import { LibraryMatchingModule } from "./modules/library-matching/library-matching.module";
import { LibrarySelectionModule } from "./modules/library-selection/library-selection.module";

/**
 * Pages the texts a library query matches.
 */
@Module({
  controllers: [],
  exports: [LibraryTextsService],
  imports: [
    LibraryMatchingModule,
    LibraryRequestsModule,
    LibrarySelectionModule,
    QueryPathsModule,
    QuerySqlPaginationModule,
  ],
  providers: [LibraryTextsResolver, LibraryTextsService],
})
export class LibraryTextsModule {}
