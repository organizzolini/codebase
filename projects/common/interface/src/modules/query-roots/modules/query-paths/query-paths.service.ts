import { Injectable } from "@nestjs/common";
import { GraphQLError } from "graphql";

import {
  PATHS_MAXIMUM_LENGTH,
  PATHS_MAXIMUM_ROWS,
} from "../../../query-inputs/query-inputs.constants";

import type { GraphQLData } from "../../../graphql-server/graphql-server.types";
import type { QueryInput } from "../../../query-inputs/query-inputs.entities";

/**
 * Splits a query of several opened paths into one query a path, which an API
 * checks as it does any other, and the rows of their one statement by path.
 */
@Injectable()
export class QueryPathsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Why the paths are refused, or undefined. */
  private findProblem(
    { pagination, path }: GraphQLData<QueryInput>,
    paths: readonly (readonly string[])[],
  ): string | undefined {
    if (path) return "A query takes its path or paths, not both.";
    if (paths.length === 0 || paths.length > PATHS_MAXIMUM_LENGTH) {
      return `A query opens 1 to ${String(PATHS_MAXIMUM_LENGTH)} paths.`;
    }

    if (new Set(paths.map(({ length }) => length)).size > 1) {
      return "A query's paths must be equally deep.";
    }

    if (
      new Set(paths.map((opened) => JSON.stringify(opened))).size < paths.length
    ) {
      return "A query's paths must differ.";
    }

    // One path keeps the page limit of the API's own.
    return paths.length > 1 &&
      paths.length * pagination.size > PATHS_MAXIMUM_ROWS
      ? `A query of several paths answers at most ${String(PATHS_MAXIMUM_ROWS)} rows, their number times the page's size.`
      : undefined;
  }

  // 🌎 Public Methods

  /** The first path's part of a query, which has one. @throws RangeError for none. */
  public firstOf<Part>([part]: readonly Part[]): Part {
    if (part === undefined) throw new RangeError("A query opens no path.");

    return part;
  }

  /**
   * The query once for each path, alike in all else.
   * @throws BAD_USER_INPUT for paths no one statement answers.
   */
  public queriesOf(
    query: GraphQLData<QueryInput>,
    paths: readonly (readonly string[])[],
  ): GraphQLData<QueryInput>[] {
    const problem = this.findProblem(query, paths);

    if (problem !== undefined) {
      throw new GraphQLError(problem, {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }

    return paths.map((path) => ({ ...query, path: [...path] }));
  }

  /** Each path's rows, in order, by the place every row says. */
  public rowsOf<Row extends Readonly<{ path: number }>>(
    rows: readonly Row[],
    count: number,
  ): Row[][] {
    return Array.from({ length: count }, (_, at) =>
      rows.filter(({ path }) => path === at),
    );
  }
}
