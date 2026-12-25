import { Injectable } from "@nestjs/common";

import { compileFilter } from "./query-sql-filter.utilities";

import type { QuerySqlBinder } from "../../query-sql.entities";
import type { QuerySqlMap, QuerySqlNode } from "../../query-sql.types";

/** Turns a filter tree into SQL, for Nest callers. */
@Injectable()
export class QuerySqlFilterService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The condition a filter tree puts on a record. */
  async compileFilter(
    root: null | QuerySqlNode | undefined,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): Promise<string> {
    return compileFilter(root, map, binder);
  }
}
