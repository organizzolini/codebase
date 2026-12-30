import { Module } from "@nestjs/common";

import { QueryPathsModule, QueryPropertiesModule } from "@codebase/interface";
import { QuerySqlGroupingModule } from "@codebase/persistence";

import { QueryErrorsModule } from "../../../../../queries/modules/query-errors/query-errors.module";
import { LibraryRequestsModule } from "../library-requests/library-requests.module";

import { LibraryFacetsResolver } from "./library-facets.resolver";
import { LibraryFacetsService } from "./library-facets.service";

/**
 * Groups the texts a library query matches under headings.
 */
@Module({
  controllers: [],
  exports: [LibraryFacetsService],
  imports: [
    LibraryRequestsModule,
    QueryErrorsModule,
    QueryPathsModule,
    QueryPropertiesModule,
    QuerySqlGroupingModule,
  ],
  providers: [LibraryFacetsResolver, LibraryFacetsService],
})
export class LibraryFacetsModule {}
