import { Injectable } from "@nestjs/common";

import { compilePage } from "./query-sql-page.utilities";

import type { AnalyticalStatement } from "../../../postgresql/postgresql.types";
import type { QuerySqlBinder } from "../../query-sql.entities";
import type { QuerySqlMap, QuerySqlPageQuery } from "../../query-sql.types";

/** Turns a sort and a page into SQL, for Nest callers. */
@Injectable()
export class QuerySqlPageService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The statement of a page of records. */
  async compilePage(
    query: QuerySqlPageQuery,
    map: QuerySqlMap,
    binder: QuerySqlBinder,
  ): Promise<AnalyticalStatement> {
    return compilePage(query, map, binder);
  }
}
