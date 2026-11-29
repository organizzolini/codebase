import { Injectable } from "@nestjs/common";
import { Command } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { PostgresqlSyncService } from "../../postgresql-sync.service";
import { PostgresqlSyncCommand } from "../postgresql-sync-command/postgresql-sync-command.command";

import { POSTGRESQL_PUSH_DESCRIPTION } from "./postgresql-push.constants";

/**
 * Sends a project's local tables up to its database in the cluster, over a
 * `kubectl port-forward` that closes afterwards.
 */
@Command({
  description: POSTGRESQL_PUSH_DESCRIPTION,
  name: "postgresql-push",
})
@Injectable()
export class PostgresqlPushCommand extends PostgresqlSyncCommand {
  // 🏗 Dependency Injection

  constructor(logger: LoggerService, sync: PostgresqlSyncService) {
    super(logger, sync);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  protected readonly direction = "push";

  // 🔏 Private Methods

  // 🌎 Public Methods
}
