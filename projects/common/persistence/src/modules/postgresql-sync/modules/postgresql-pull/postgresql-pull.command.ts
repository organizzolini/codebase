import { Injectable } from "@nestjs/common";
import { Command } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { PostgresqlSyncService } from "../../postgresql-sync.service";
import { PostgresqlSyncCommand } from "../postgresql-sync-command/postgresql-sync-command.command";

import { POSTGRESQL_PULL_DESCRIPTION } from "./postgresql-pull.constants";

/**
 * Brings a project's tables down from its database in the cluster into its local database, over a
 * `kubectl port-forward` that closes afterwards.
 */
@Command({
  description: POSTGRESQL_PULL_DESCRIPTION,
  name: "postgresql-pull",
})
@Injectable()
export class PostgresqlPullCommand extends PostgresqlSyncCommand {
  // 🏗 Dependency Injection

  constructor(logger: LoggerService, sync: PostgresqlSyncService) {
    super(logger, sync);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  protected readonly direction = "pull";

  // 🔏 Private Methods

  // 🌎 Public Methods
}
