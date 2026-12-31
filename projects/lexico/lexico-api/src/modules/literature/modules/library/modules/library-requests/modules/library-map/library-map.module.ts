import { Module } from "@nestjs/common";

import { QuerySqlFilteringModule } from "@codebase/persistence";

import { QueryErrorsModule } from "../../../../../../../queries/modules/query-errors/query-errors.module";

import { LibraryMapService } from "./library-map.service";

/**
 * Maps the library's attributes for the shared query builder.
 */
@Module({
  controllers: [],
  exports: [LibraryMapService],
  imports: [QueryErrorsModule, QuerySqlFilteringModule],
  providers: [LibraryMapService],
})
export class LibraryMapModule {}
