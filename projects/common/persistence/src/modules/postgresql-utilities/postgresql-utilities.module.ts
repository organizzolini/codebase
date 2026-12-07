import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { PostgresqlCredentialsModule } from "./modules/postgresql-credentials/postgresql-credentials.module";
import { PostgresqlDumpModule } from "./modules/postgresql-dump/postgresql-dump.module";
import { PostgresqlTablesModule } from "./modules/postgresql-tables/postgresql-tables.module";
import { PostgresqlUtilitiesService } from "./postgresql-utilities.service";

/**
 * Provides `PostgresqlUtilitiesService`, the one place the export and import
 * commands run `pg_dump` and `pg_restore` from, and re-exports the services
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
    ProcessesModule,
  ],
  providers: [PostgresqlUtilitiesService],
})
export class PostgresqlUtilitiesModule {}
