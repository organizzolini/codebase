import { Injectable } from "@nestjs/common";

import { postgresConnection } from "./postgresql-connection.utilities";

import type {
  PostgresConnection,
  PostgresConnectionSource,
} from "../../postgresql.types";

/** Resolves a project's Postgres connection from its prefixed environment variables. */
@Injectable()
export class PostgresqlConnectionService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Reads and defaults the connection described by the project's prefixed variables. */
  connection(source: PostgresConnectionSource): PostgresConnection {
    return postgresConnection(source);
  }
}
