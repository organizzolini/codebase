import { Inject, Injectable } from "@nestjs/common";

import { PostgresqlConnectionService } from "@codebase/persistence";

import { AttributeTree } from "./modules/attribute/attribute-tree.entities";

import type { EntityManager } from "typeorm";

/**
 * Refreshes the views over the rows a run wrote. The rows themselves are read
 * and written through the entities.
 */
@Injectable()
export class DatabaseService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(PostgresqlConnectionService)
    private readonly postgresqlConnectionService: PostgresqlConnectionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Refreshes the attribute trees through `manager`, without locking readers out; in the caller's transaction when it has one.
   */
  async refreshViews(manager: EntityManager): Promise<void> {
    await this.postgresqlConnectionService.refreshMaterializedViews(manager, [
      AttributeTree,
    ]);
  }
}
