import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { PostgresqlErdModule } from "./modules/postgresql-erd/postgresql-erd.module";
import { PostgresqlSeedModule } from "./modules/postgresql-sync/modules/postgresql-seed/postgresql-seed.module";
import { PostgresqlSyncModule } from "./modules/postgresql-sync/postgresql-sync.module";
import { PostgresqlExportModule } from "./modules/postgresql-utilities/modules/postgresql-export/postgresql-export.module";
import { PostgresqlImportModule } from "./modules/postgresql-utilities/modules/postgresql-import/postgresql-import.module";
import { IngestAnalyticalDataModule } from "./modules/postgresql/modules/ingest-analytical-data/ingest-analytical-data.module";
import { PostgresqlNormalizationCompareModule } from "./modules/postgresql/modules/postgresql-normalization/modules/postgresql-normalization-compare/postgresql-normalization-compare.module";
import { PostgresqlNormalizationMeasureModule } from "./modules/postgresql/modules/postgresql-normalization/modules/postgresql-normalization-measure/postgresql-normalization-measure.module";
import { RenderDirectedAcyclicGraphDataModule } from "./modules/render/modules/render-command/modules/render-directed-acyclic-graph-data/render-directed-acyclic-graph-data.module";
import { RenderGraphDataModule } from "./modules/render/modules/render-command/modules/render-graph-data/render-graph-data.module";
import { RenderTreeDataModule } from "./modules/render/modules/render-command/modules/render-tree-data/render-tree-data.module";
import { TypeormMigrationSqlModule } from "./modules/typeorm-migration-sql/typeorm-migration-sql.module";

/**
 * Root module of the database command line. Each command names its
 * database by URI, so it holds no `ConfigModule` and no `PostgresqlModule`:
 * the command line starts without any `<PROJECT>_POSTGRES_*` variable and
 * opens no connection until a command's options are validated.
 */
@Module({
  imports: [
    DiscoveryModule,
    IngestAnalyticalDataModule,
    LoggerModule,
    PostgresqlErdModule,
    PostgresqlExportModule,
    PostgresqlImportModule,
    PostgresqlNormalizationCompareModule,
    PostgresqlNormalizationMeasureModule,
    PostgresqlSeedModule,
    PostgresqlSyncModule,
    RenderDirectedAcyclicGraphDataModule,
    RenderGraphDataModule,
    RenderTreeDataModule,
    TypeormMigrationSqlModule,
  ],
})
export class MainModule {}
