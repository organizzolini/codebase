import { Injectable } from "@nestjs/common";
import pluralize from "pluralize";

import {
  POSTGRES_NORMALIZATION_ID_COLUMN,
  POSTGRES_NORMALIZATION_MAXIMUM_STEPS,
  POSTGRES_NORMALIZATION_TOTAL_PATTERN,
  POSTGRES_NORMALIZATION_TOTAL_TYPE_PATTERN,
} from "./postgresql-normalization-references.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationForeignKey,
  PostgresNormalizationTable,
} from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationRoute } from "./postgresql-normalization-references.types";

/**
 * Lists what a table may repeat of the tables its foreign keys link it to.
 */
@Injectable()
export class PostgresqlNormalizationReferencesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The routes of 2 or 3 steps from `table` to `target`, passing no table twice. */
  private findPaths(
    table: PostgresNormalizationTable,
    target: string,
    tables: readonly PostgresNormalizationTable[],
  ): PostgresNormalizationForeignKey[][] {
    const paths: PostgresNormalizationForeignKey[][] = [];
    let routes: PostgresNormalizationRoute[] = [
      { end: table.name, passed: [], path: [] },
    ];
    for (let step = 1; step <= POSTGRES_NORMALIZATION_MAXIMUM_STEPS; step++) {
      const next = routes.flatMap(({ end, passed, path }) =>
        tables
          .filter(({ name }) => name === end)
          .flatMap(({ foreignKeys }) => foreignKeys)
          .map((key) => ({
            end: key.referencedTable,
            passed: [...passed, end],
            path: [...path, key],
          })),
      );
      paths.push(
        ...next
          .filter(({ end, path }) => end === target && path.length > 1)
          .map(({ path }) => path),
      );
      routes = next.filter(
        ({ end, passed }) => end !== target && !passed.includes(end),
      );
    }
    return paths;
  }

  /** Whether every column of the shortcut travels unchanged along the path, which then always agrees. */
  private isImplied(
    { columns, referencedColumns }: PostgresNormalizationForeignKey,
    path: readonly PostgresNormalizationForeignKey[],
  ): boolean {
    return referencedColumns.every((target, index) =>
      path
        .reduce(
          (reached, key) =>
            key.columns.flatMap((column, position) =>
              reached.includes(column)
                ? key.referencedColumns.slice(position, position + 1)
                : [],
            ),
          columns.slice(index, index + 1),
        )
        .includes(target),
    );
  }

  /** Whether `comment_count` counts `comments` or `post_comments`. */
  private isTotalOf(column: string, childTable: string): boolean {
    const counted = column.replace(POSTGRES_NORMALIZATION_TOTAL_PATTERN, "");
    const child = childTable.replace(/^[^.]*\./u, "");

    return `_${pluralize(child)}`.endsWith(`_${pluralize(counted)}`);
  }

  /** Leaves out a table's keys to itself, where every column would match. */
  private listCopiedColumns(
    table: PostgresNormalizationTable,
    tables: readonly PostgresNormalizationTable[],
  ): PostgresNormalizationCandidate[] {
    return table.foreignKeys.flatMap((foreignKey) => {
      const parentColumns = tables
        .filter(
          ({ name }) =>
            name === foreignKey.referencedTable && name !== table.name,
        )
        .flatMap(({ columns }) => columns);

      return table.columns
        .filter(
          ({ generated, name, type }) =>
            !generated &&
            name !== POSTGRES_NORMALIZATION_ID_COLUMN &&
            !foreignKey.columns.includes(name) &&
            parentColumns.some(
              (parent) => parent.name === name && parent.type === type,
            ),
        )
        .map(({ name }) => ({
          column: name,
          foreignKey,
          kind: "copied-parent-column",
          table: table.name,
        }));
    });
  }

  /** Foreign keys whose table a longer route reaches too, unless the keys on it make both agree. */
  private listShortcuts(
    table: PostgresNormalizationTable,
    tables: readonly PostgresNormalizationTable[],
  ): PostgresNormalizationCandidate[] {
    return table.foreignKeys.flatMap((shortcut) =>
      this.findPaths(table, shortcut.referencedTable, tables)
        .filter((path) => !this.isImplied(shortcut, path))
        .map((path) => ({
          columns: shortcut.columns,
          kind: "shortcut-foreign-key",
          path,
          shortcut,
          table: table.name,
        })),
    );
  }

  /** Counts named after a child table. */
  private listStoredTotals(
    table: PostgresNormalizationTable,
    tables: readonly PostgresNormalizationTable[],
  ): PostgresNormalizationCandidate[] {
    const children = tables.flatMap(({ foreignKeys, name }) =>
      foreignKeys
        .filter(({ referencedTable }) => referencedTable === table.name)
        .map((childKey) => ({ childKey, childTable: name })),
    );

    return table.columns
      .filter(
        ({ generated, name, type }) =>
          !generated &&
          POSTGRES_NORMALIZATION_TOTAL_PATTERN.test(name) &&
          POSTGRES_NORMALIZATION_TOTAL_TYPE_PATTERN.test(type),
      )
      .flatMap(({ name }) =>
        children
          .filter(({ childTable }) => this.isTotalOf(name, childTable))
          .map(({ childKey, childTable }) => ({
            childKey,
            childTable,
            column: name,
            kind: "stored-total",
            table: table.name,
          })),
      );
  }

  // 🌎 Public Methods

  /** Shortcuts, then copied columns, then totals, each in the order of the tables given. */
  list(
    table: PostgresNormalizationTable,
    tables: readonly PostgresNormalizationTable[],
  ): PostgresNormalizationCandidate[] {
    return [
      ...this.listShortcuts(table, tables),
      ...this.listCopiedColumns(table, tables),
      ...this.listStoredTotals(table, tables),
    ];
  }
}
