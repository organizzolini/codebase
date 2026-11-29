import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { PostgresqlUtilitiesService } from "../postgresql-utilities/postgresql-utilities.service";
import { qualifyTableNames } from "../postgresql-utilities/postgresql-utilities.utilities";

import { PostgresqlMergeService } from "./modules/postgresql-merge/postgresql-merge.service";
import { PostgresqlPortForwardService } from "./modules/postgresql-port-forward/postgresql-port-forward.service";
import {
  mergedTableMessage,
  noTablesMessage,
  POSTGRESQL_SYNC_REPLACE_CONTENT,
  PostgresqlSyncError,
  replaceDryRunMessage,
  syncDoneMessage,
  syncStartMessage,
} from "./postgresql-sync.constants";

import type { PostgresUriConnection } from "../postgresql-utilities/postgresql-utilities.types";
import type { PostgresMergeResult } from "./modules/postgresql-merge/postgresql-merge.types";
import type {
  PostgresqlSyncLabels,
  PostgresqlSyncPlan,
  PostgresqlSyncSession,
  PostgresqlSyncTransfer,
} from "./postgresql-sync.types";

/**
 * Moves a project's tables between its local database and its database in the
 * cluster, over a port forward that closes afterwards. `merge` inserts what
 * the target lacks and updates what differs, deleting nothing; `replace` drops
 * the tables and creates them again from the source.
 */
@Injectable()
export class PostgresqlSyncService {
  // 🏗 Dependency Injection

  constructor(
    private readonly merge: PostgresqlMergeService,
    private readonly portForward: PostgresqlPortForwardService,
    private readonly postgresClient: PostgresqlUtilitiesService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(PostgresqlSyncService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Logs what the sync is about to do. */
  private announce(
    plan: PostgresqlSyncPlan,
    tables: readonly string[],
    labels: PostgresqlSyncLabels,
  ): void {
    this.logger.log(syncStartMessage(plan, tables, labels));
  }

  /** Logs what a merge did to each table, then the end of the sync. */
  private conclude(
    plan: PostgresqlSyncPlan,
    labels: PostgresqlSyncLabels,
    results: readonly PostgresMergeResult[],
  ): void {
    for (const result of results) this.logger.log(mergedTableMessage(result));
    this.logger.log(syncDoneMessage(plan.dryRun, labels.target));
  }

  /**
   * Opens the forward to the cluster and says which end is the source: the
   * local database for a push, the cluster's for a pull.
   * @throws PostgresPortForwardError when the cluster cannot be reached.
   */
  private async connect(
    plan: PostgresqlSyncPlan,
  ): Promise<PostgresqlSyncSession> {
    const forward = await this.portForward.open({
      environment: plan.environment,
      project: plan.project,
    });
    const { database, host, password, port, username } = plan.local;
    const local: PostgresUriConnection = {
      database,
      host,
      password,
      port,
      username,
    };
    const cluster = `${plan.project}_${plan.environment} in the cluster`;
    const here = `local ${database}`;

    return plan.direction === "push"
      ? {
          forward,
          labels: { source: here, target: cluster },
          source: local,
          target: forward.connection,
        }
      : {
          forward,
          labels: { source: cluster, target: here },
          source: forward.connection,
          target: local,
        };
  }

  /**
   * Drops the tables in the target and creates them again from the source,
   * through a dump that is removed afterwards. A dry run only says what it
   * would drop.
   * @throws A client tool's error when `pg_dump` or `pg_restore` is missing,
   * the wrong version, or fails.
   */
  private async replaceTables({
    labels,
    plan,
    source,
    tables,
    target,
  }: PostgresqlSyncTransfer): Promise<void> {
    if (plan.dryRun) {
      this.logger.log(
        replaceDryRunMessage(tables, labels.source, labels.target),
      );
      return;
    }

    await this.postgresClient.ensureTool("pg_dump");
    await this.postgresClient.ensureTool("pg_restore");
    const directory = await fs.mkdtemp(
      path.join(os.tmpdir(), "database-sync-"),
    );
    const file = path.join(directory, "sync.dump");

    try {
      await this.postgresClient.dump({
        connection: source,
        content: POSTGRESQL_SYNC_REPLACE_CONTENT,
        file,
        tables,
      });
      await this.postgresClient.restore({
        clean: true,
        connection: target,
        content: POSTGRESQL_SYNC_REPLACE_CONTENT,
        contents: await this.postgresClient.list(file),
        file,
        tables,
      });
    } finally {
      await fs.rm(directory, { force: true, recursive: true });
    }
  }

  /**
   * The tables to sync: those named, or every table of the source's schema
   * but the migrations table.
   * @throws PostgresqlSyncError when there are none.
   */
  private async tablesOf(
    plan: PostgresqlSyncPlan,
    source: PostgresUriConnection,
    label: string,
  ): Promise<string[]> {
    const { schema } = plan.local;
    const tables =
      plan.tables === undefined
        ? await this.postgresClient.listTables({ connection: source, schema })
        : [...new Set(qualifyTableNames(plan.tables, schema))];

    if (tables.length === 0) {
      throw new PostgresqlSyncError(noTablesMessage(schema, label));
    }
    return tables;
  }

  // 🌎 Public Methods

  /**
   * Syncs the plan's tables in its direction, and closes the forward however
   * it ends.
   * @throws PostgresqlSyncError, PostgresPortForwardError, PostgresMergeError,
   * or a client tool's error, with the target as it was unless a replace was
   * under way.
   */
  async run(plan: PostgresqlSyncPlan): Promise<void> {
    const session = await this.connect(plan);

    try {
      const { labels, source, target } = session;
      const tables = await this.tablesOf(plan, source, labels.source);
      this.announce(plan, tables, labels);
      let results: readonly PostgresMergeResult[] = [];
      if (plan.mode === "merge") {
        results = await this.merge.merge({
          dryRun: plan.dryRun,
          source,
          tables,
          target,
        });
      } else {
        await this.replaceTables({ labels, plan, source, tables, target });
      }
      this.conclude(plan, labels, results);
    } finally {
      await session.forward.close();
    }
  }
}
