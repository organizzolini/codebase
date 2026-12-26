import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { PostgresqlConnectionService } from "@codebase/persistence";

import { AttributeTree } from "./modules/facets/facets.entities";

import type { EntityManager } from "typeorm";

/**
 * Reports on the Postgres connection every caelundas application shares, and
 * refreshes the views over the rows a run wrote. The rows themselves are read
 * and written through the entities.
 */
@Injectable()
export class DatabaseService {
  // 🏗 Dependency Injection

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly postgresqlConnectionService: PostgresqlConnectionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Whether the connection to the database is currently open. */
  isConnected(): boolean {
    return this.dataSource.isInitialized;
  }

  /**
   * Refreshes the attribute trees through `manager`, without locking readers out; in the caller's transaction when it has one.
   */
  async refreshViews(manager: EntityManager): Promise<void> {
    await this.postgresqlConnectionService.refreshMaterializedViews(manager, [
      AttributeTree,
    ]);
  }
}
