import { Injectable } from "@nestjs/common";

import {
  POSTGRES_NORMALIZATION_MAXIMUM_STEPS,
  POSTGRES_NORMALIZATION_OWN_COLUMNS,
} from "./postgresql-normalization-references.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationForeignKey,
  PostgresNormalizationTable,
} from "../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationNeed,
  PostgresNormalizationRoute,
} from "./postgresql-normalization-references.types";

/**
 * Lists what a table may repeat of the tables its foreign keys link it to, and which columns any candidate repeats.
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

  /** The columns that `columns` reach through a key. */
  private followKey(
    key: PostgresNormalizationForeignKey,
    columns: readonly string[],
  ): string[] {
    const reached: string[] = [];
    for (const [position, column] of key.columns.entries()) {
      if (columns.includes(column)) {
        reached.push(...key.referencedColumns.slice(position, position + 1));
      }
    }
    return reached;
  }

  /** Whether every column of the shortcut travels unchanged along the path, which then always agrees. */
  private isImplied(
    { columns, referencedColumns }: PostgresNormalizationForeignKey,
    path: readonly PostgresNormalizationForeignKey[],
  ): boolean {
    return referencedColumns.every((target, index) => {
      let reached = columns.slice(index, index + 1);
      for (const key of path) {
        reached = this.followKey(key, reached);
      }
      return reached.includes(target);
    });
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
            !POSTGRES_NORMALIZATION_OWN_COLUMNS.has(name) &&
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

  /** What following a foreign key from `table` reads. */
  private listKeyNeeds(
    table: string,
    {
      columns,
      referencedColumns,
      referencedTable,
    }: PostgresNormalizationForeignKey,
  ): PostgresNormalizationNeed[] {
    return [
      { columns, table },
      { columns: referencedColumns, table: referencedTable },
    ];
  }

  /** Foreign keys whose table a longer route reaches too, unless the keys on it make both agree. */
  private listShortcuts(
    table: PostgresNormalizationTable,
    tables: readonly PostgresNormalizationTable[],
  ): PostgresNormalizationCandidate[] {
    const shortcuts: PostgresNormalizationCandidate[] = [];
    for (const shortcut of table.foreignKeys) {
      const { columns, referencedTable } = shortcut;
      for (const path of this.findPaths(table, referencedTable, tables)) {
        if (!this.isImplied(shortcut, path)) {
          shortcuts.push({
            columns,
            kind: "shortcut-foreign-key",
            path,
            shortcut,
            table: table.name,
          });
        }
      }
    }
    return shortcuts;
  }

  // 🌎 Public Methods

  /** Shortcuts, then copied columns, each in the order of the tables given. */
  list(
    table: PostgresNormalizationTable,
    tables: readonly PostgresNormalizationTable[],
  ): PostgresNormalizationCandidate[] {
    return [
      ...this.listShortcuts(table, tables),
      ...this.listCopiedColumns(table, tables),
    ];
  }

  /** The columns a candidate is about, without what determines them. */
  listColumns(candidate: PostgresNormalizationCandidate): string[] {
    if ("dependents" in candidate) {
      return candidate.dependents;
    }
    if (candidate.kind === "join-dependency") {
      return [...new Set(candidate.components.flat())];
    }

    return "columns" in candidate ? candidate.columns : [candidate.column];
  }

  /** The columns that testing a candidate reads, by table. */
  listNeeds(
    candidate: PostgresNormalizationCandidate,
  ): PostgresNormalizationNeed[] {
    const { table } = candidate;
    const own = { columns: this.listColumns(candidate), table };
    if ("determinant" in candidate) {
      return [own, { columns: candidate.determinant, table }];
    }
    if (candidate.kind === "copied-parent-column") {
      const { column, foreignKey } = candidate;

      return [
        own,
        { columns: [column], table: foreignKey.referencedTable },
        ...this.listKeyNeeds(table, foreignKey),
      ];
    }
    if (candidate.kind !== "shortcut-foreign-key") {
      return [own];
    }

    const { path, shortcut } = candidate;

    return [
      ...this.listKeyNeeds(table, shortcut),
      // Each step starts where the one before it ended.
      ...path.flatMap((key, step) =>
        this.listKeyNeeds(path[step - 1]?.referencedTable ?? table, key),
      ),
    ];
  }

  /** The columns a candidate repeats. Those that a shortcut's path starts from, or that every part of a join has, determine the others. */
  listRepeated(candidate: PostgresNormalizationCandidate): string[] {
    const columns = this.listColumns(candidate);
    if (candidate.kind === "join-dependency") {
      const repeated = new Set<string>();
      for (const component of candidate.components) {
        for (const column of columns) {
          if (!component.includes(column)) {
            repeated.add(column);
          }
        }
      }

      return columns.filter((column) => repeated.has(column));
    }

    return candidate.kind === "shortcut-foreign-key"
      ? columns.filter((column) => !candidate.path[0]?.columns.includes(column))
      : columns;
  }

  /** Sorts by name in a fixed locale, so that every machine sorts alike. */
  sortBy<Item>(items: readonly Item[], name: (item: Item) => string): Item[] {
    return items.toSorted((left, right) => {
      const [first, second] = [name(left), name(right)];

      // `a1` and `a01` are equal as numbers.
      return (
        first.localeCompare(second, "en", { numeric: true }) ||
        Number(first > second) - Number(first < second)
      );
    });
  }
}
