import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { PostgresqlTablesService } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";
import { PostgresqlUtilitiesService } from "../../../postgresql-utilities/postgresql-utilities.service";
import { PostgresqlMergeService } from "../postgresql-merge/postgresql-merge.service";
import { PostgresqlPortForwardService } from "../postgresql-port-forward/postgresql-port-forward.service";
import { PostgresqlRefreshService } from "../postgresql-refresh/postgresql-refresh.service";

import {
  mergedTableMessage,
  migrationsDifferMessage,
  noTablesMessage,
  POSTGRESQL_TRANSFER_REPLACE_CONTENT,
  PostgresqlTransferError,
  refreshedViewsMessage,
  replaceDryRunMessage,
  transferDoneMessage,
  transferStartMessage,
} from "./postgresql-transfer.constants";

import type { PostgresUriConnection } from "../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresMergeResult } from "../postgresql-merge/postgresql-merge.types";
import type {
  PostgresqlClusterAccess,
  PostgresqlPortForward,
} from "../postgresql-port-forward/postgresql-port-forward.types";
import type {
  PostgresqlTransferEndpoint,
  PostgresqlTransferLabels,
  PostgresqlTransferPlan,
  PostgresqlTransferSession,
  PostgresqlTransferWork,
} from "./postgresql-transfer.types";

/**
 * Moves a project's tables between its local and cluster databases, directly or
 * over a port forward that closes afterwards. `merge` inserts and updates rows, deleting
 * nothing; `replace` drops and recreates the tables. Asked to, it then
 * refreshes the target's materialized views.
 */
@Injectable()
export class PostgresqlTransferService {
  // 🏗 Dependency Injection

  constructor(
    private readonly merge: PostgresqlMergeService,
    private readonly portForward: PostgresqlPortForwardService,
    private readonly postgresClient: PostgresqlUtilitiesService,
    private readonly refresh: PostgresqlRefreshService,
    private readonly tableNames: PostgresqlTablesService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(PostgresqlTransferService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Logs what the sync is about to do. */
  private announce(
    plan: PostgresqlTransferPlan,
    tables: readonly string[],
    labels: PostgresqlTransferLabels,
  ): void {
    this.logger.log(transferStartMessage(plan, tables, labels));
  }

  /** Logs what a merge did to each table, then the end of the sync. */
  private conclude(
    plan: PostgresqlTransferPlan,
    labels: PostgresqlTransferLabels,
    results: readonly PostgresMergeResult[],
  ): void {
    for (const result of results) {
      this.logger.log(mergedTableMessage(result, plan.dryRun));
    }
    this.logger.log(transferDoneMessage(plan.dryRun, labels.target));
  }

  /**
   * Reaches the cluster, then reads the source and target as the plan names them.
   * @throws PostgresPortForwardError.
   */
  private async connect(
    plan: PostgresqlTransferPlan,
  ): Promise<PostgresqlTransferSession> {
    const forward = plan.direct
      ? this.directAccess(plan)
      : await this.portForward.open({
          access: [
            ...(plan.source === "local" ? [] : (["read"] as const)),
            ...(plan.target === "local" ? [] : (["write"] as const)),
          ],
          project: plan.project,
        });
    const source = this.endpoint(plan, forward, {
      access: "read",
      endpoint: plan.source,
    });
    const target = this.endpoint(plan, forward, {
      access: "write",
      endpoint: plan.target,
    });

    return {
      forward,
      labels: { source: source.label, target: target.label },
      source: source.connection,
      target: target.connection,
    };
  }

  /** The cluster's databases at the local host and login, with nothing to close. */
  private directAccess({
    local: { host, password, port, username },
    project,
  }: PostgresqlTransferPlan): PostgresqlPortForward {
    return {
      close: async (): Promise<void> => {
        await Promise.resolve();
      },
      connect: (environment) => ({
        database: `${project}_${environment}`,
        host,
        password,
        port,
        username,
      }),
    };
  }

  /** The connection to one end of the transfer, and how it reads in the log. */
  private endpoint(
    { local, project }: PostgresqlTransferPlan,
    forward: PostgresqlPortForward,
    {
      access,
      endpoint,
    }: {
      access: PostgresqlClusterAccess;
      endpoint: PostgresqlTransferEndpoint;
    },
  ): { connection: PostgresUriConnection; label: string } {
    if (endpoint !== "local") {
      return {
        connection: forward.connect(endpoint, access),
        label: `${project}_${endpoint} in the cluster`,
      };
    }

    const { database, host, password, port, username } = local;
    return {
      connection: { database, host, password, port, username },
      label: `local ${database}`,
    };
  }

  /**
   * The `others` missing from `ran`, but those before the first both share: a
   * squash leaves their names where they ran.
   */
  private missingMigrations(
    ran: readonly string[],
    others: readonly string[],
  ): string[] {
    const shared = others.findIndex((name) => ran.includes(name));
    return others
      .slice(Math.max(shared, 0))
      .filter((name) => !ran.includes(name));
  }

  /**
   * Refreshes the target schema's materialized views when asked, whatever the
   * sync changed, so views an interrupted run left stale come right.
   */
  private async refreshViews({
    labels,
    plan,
    tables,
    target,
  }: PostgresqlTransferWork): Promise<void> {
    if (!plan.refreshViews) return;
    const views = await this.refresh.refresh({
      connection: target,
      dryRun: plan.dryRun,
      schema: plan.local.schema,
      tables,
    });
    this.logger.log(refreshedViewsMessage(views, plan.dryRun, labels.target));
  }

  /**
   * Drops the tables in the target and recreates them from the source through a
   * temporary dump; a dry run only names them.
   */
  private async replaceTables({
    labels,
    plan,
    source,
    tables,
    target,
  }: PostgresqlTransferWork): Promise<void> {
    await this.postgresClient.ensureTool("pg_dump");
    await this.postgresClient.ensureTool("pg_restore");
    await this.postgresClient.ensureTool("psql");
    await this.requireSameMigrations({ labels, plan, source, target });
    if (plan.dryRun) {
      this.logger.log(
        replaceDryRunMessage(tables, labels.source, labels.target),
      );
      return;
    }

    const directory = await fs.mkdtemp(
      path.join(os.tmpdir(), "database-sync-"),
    );
    const file = path.join(directory, "sync.dump");

    try {
      await this.postgresClient.dump({
        connection: source,
        content: POSTGRESQL_TRANSFER_REPLACE_CONTENT,
        file,
        tables,
      });
      await this.postgresClient.restore({
        clean: true,
        connection: target,
        content: POSTGRESQL_TRANSFER_REPLACE_CONTENT,
        contents: await this.postgresClient.list(file),
        file,
        tables,
      });
    } finally {
      await fs.rm(directory, { force: true, recursive: true });
    }
  }

  /**
   * Refuses differing migrations, since a replace copies table definitions but
   * not the record of migrations. @throws PostgresqlTransferError.
   */
  private async requireSameMigrations({
    labels,
    plan,
    source,
    target,
  }: Omit<PostgresqlTransferWork, "tables">): Promise<void> {
    const { schema } = plan.local;
    const migrationsOf = async (
      connection: PostgresUriConnection,
    ): Promise<string[]> =>
      this.postgresClient.listMigrations({ connection, schema });
    const [ofSource, ofTarget] = await Promise.all([
      migrationsOf(source),
      migrationsOf(target),
    ]);
    const missingFromSource = this.missingMigrations(ofSource, ofTarget);
    const missingFromTarget = this.missingMigrations(ofTarget, ofSource);
    if (missingFromSource.length + missingFromTarget.length === 0) return;

    throw new PostgresqlTransferError(
      migrationsDifferMessage({
        [labels.source]: missingFromSource,
        [labels.target]: missingFromTarget,
      }),
    );
  }

  /**
   * The tables to sync: those named, or every table of the source's schema
   * but `migrations` and `typeorm_metadata`.
   * @throws PostgresqlTransferError when there are none.
   */
  private async tablesOf(
    plan: PostgresqlTransferPlan,
    source: PostgresUriConnection,
    label: string,
  ): Promise<string[]> {
    const { schema } = plan.local;
    const tables =
      plan.tables === undefined
        ? await this.postgresClient.listTables({ connection: source, schema })
        : [...new Set(this.tableNames.qualifyTableNames(plan.tables, schema))];

    if (tables.length === 0) {
      throw new PostgresqlTransferError(noTablesMessage(schema, label));
    }
    return tables;
  }

  // 🌎 Public Methods

  /**
   * Syncs the plan's tables from source to target, closing the forward however
   * it ends. @throws PostgresqlTransferError, PostgresMergeError,
   * PostgresqlRefreshError, a tool's error.
   */
  async run(plan: PostgresqlTransferPlan): Promise<void> {
    const session = await this.connect(plan);

    try {
      const { labels, source, target } = session;
      const tables = await this.tablesOf(plan, source, labels.source);
      this.announce(plan, tables, labels);
      const work = { labels, plan, source, tables, target };
      let results: readonly PostgresMergeResult[] = [];
      if (plan.mode === "merge") {
        results = await this.merge.merge({
          dryRun: plan.dryRun,
          filters: plan.filters,
          source,
          tables,
          target,
        });
      } else {
        await this.replaceTables(work);
      }
      this.conclude(plan, labels, results);
      await this.refreshViews(work);
    } finally {
      await session.forward.close();
    }
  }
}
