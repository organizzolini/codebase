import { Module } from "@nestjs/common";

import { QueryPathsModule } from "@codebase/interface";
import { Text, TypeOrmModule } from "@codebase/lexico-db";
import {
  AnalyticalIngestModule,
  QuerySqlFilteringModule,
} from "@codebase/persistence";

import { QueryFiltersModule } from "../../../../../queries/modules/query-filters/query-filters.module";
import { QueriesModule } from "../../../../../queries/queries.module";
import { LibraryAttributesModule } from "../library-attributes/library-attributes.module";

import { LibraryRequestsService } from "./library-requests.service";
import { LibraryMapModule } from "./modules/library-map/library-map.module";

/**
 * Checks library queries and runs their statements.
 */
@Module({
  controllers: [],
  exports: [LibraryRequestsService],
  imports: [
    AnalyticalIngestModule,
    LibraryAttributesModule,
    LibraryMapModule,
    QueriesModule,
    QueryFiltersModule,
    QueryPathsModule,
    QuerySqlFilteringModule,
    TypeOrmModule.forFeature([Text]),
  ],
  providers: [LibraryRequestsService],
})
export class LibraryRequestsModule {}
