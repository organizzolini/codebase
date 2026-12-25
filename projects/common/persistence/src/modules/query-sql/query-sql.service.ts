import { Injectable } from "@nestjs/common";

import { QuerySqlBinder } from "./query-sql.entities";

/** Builds query SQL over a project's attribute map, for Nest callers. */
@Injectable()
export class QuerySqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** A binder for one statement. */
  createBinder(): QuerySqlBinder {
    return new QuerySqlBinder();
  }
}
