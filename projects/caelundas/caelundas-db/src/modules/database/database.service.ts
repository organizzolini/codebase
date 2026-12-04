import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { refreshMaterializedViews } from "@codebase/persistence";

import { TagTree } from "./modules/facets/tag-tree.entity";
import { CalendarEventTagSet } from "./modules/facts/calendar-event-tag-set.entity";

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
   * Refreshes the tag trees and tag sets through `manager`, without locking readers out; in the caller's transaction when it has one.
   */
  async refreshViews(manager: EntityManager): Promise<void> {
    await refreshMaterializedViews(manager, [TagTree, CalendarEventTagSet]);
  }
}
