import { Injectable } from "@nestjs/common";

import { compileLevel } from "./query-sql-level.utilities";

import type { AnalyticalStatement } from "../../../postgresql/postgresql.types";
import type { QuerySqlBinder } from "../../query-sql.entities";
import type { QuerySqlLevelQuery, QuerySqlMap } from "../../query-sql.types";

/** Turns one level of a grouping into SQL, for Nest callers. */
@Injectable()
export class QuerySqlLevelService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The statement of a page of one level's headings. */
  async compileLevel(
    query: QuerySqlLevelQuery,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): Promise<AnalyticalStatement> {
    return compileLevel(query, map, binder);
  }
}
