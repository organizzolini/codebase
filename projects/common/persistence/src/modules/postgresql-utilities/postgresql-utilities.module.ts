import { Module } from "@nestjs/common";

import { ExecutionModule } from "@codebase/processes";

import { PostgresqlCredentialsModule } from "./modules/postgresql-credentials/postgresql-credentials.module";
import { PostgresqlDumpModule } from "./modules/postgresql-dump/postgresql-dump.module";
import { PostgresqlTablesModule } from "./modules/postgresql-tables/postgresql-tables.module";
import { PostgresqlViewsModule } from "./modules/postgresql-views/postgresql-views.module";
import { PostgresqlUtilitiesService } from "./postgresql-utilities.service";

/**
 * Provides `PostgresqlUtilitiesService`, the one place the export and import
 * commands run `pg_dump`, `pg_restore` and `psql` from, and re-exports the services
 * that parse dumps, credentials, and table names.
 */
@Module({
  controllers: [],
  exports: [
    PostgresqlCredentialsModule,
    PostgresqlDumpModule,
    PostgresqlTablesModule,
    PostgresqlUtilitiesService,
  ],
  imports: [
    PostgresqlCredentialsModule,
    PostgresqlDumpModule,
    PostgresqlTablesModule,
    PostgresqlViewsModule,
    ExecutionModule,
  ],
  providers: [PostgresqlUtilitiesService],
})
export class PostgresqlUtilitiesModule {}
