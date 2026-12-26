import { Global, Module } from "@nestjs/common";
import { getDataSourceToken } from "@nestjs/typeorm";

import { NO_DATABASE_DATA_SOURCE } from "./no-database.constants";

/**
 * Stands in for `CaelundasDatabaseModule` in a test that boots the whole
 * root module without a reachable Postgres. It provides the data source the
 * repositories are made from, answering a read of stars and of figure lines
 * from a few fixtures and any other read with no rows. A graph repository
 * needs the entity metadata, so a test overrides the attribute repository itself.
 */
@Global()
@Module({
  exports: [getDataSourceToken()],
  providers: [
    {
      provide: getDataSourceToken(),
      useValue: NO_DATABASE_DATA_SOURCE,
    },
  ],
})
export class NoDatabaseModule {}
