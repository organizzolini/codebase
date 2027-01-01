import { Injectable } from "@nestjs/common";

import { startPostgresContainer } from "./postgresql-container.utilities";

import type {
  PostgresContainerOptions,
  StartedPostgresContainer,
} from "./postgresql-container.types";

/**
 * Starts the throwaway Postgres a command reads a project's migrated schema
 * from.
 */
@Injectable()
export class PostgresqlContainerService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Starts a container holding the project's migrations. */
  async start(
    options: PostgresContainerOptions,
  ): Promise<StartedPostgresContainer> {
    return startPostgresContainer(options);
  }
}
