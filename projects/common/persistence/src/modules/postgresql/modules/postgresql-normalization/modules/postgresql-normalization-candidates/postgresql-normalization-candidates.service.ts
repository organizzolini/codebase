import { Injectable } from "@nestjs/common";
import pluralize from "pluralize";

import {
  POSTGRES_NORMALIZATION_AUDIT_COLUMNS,
  POSTGRES_NORMALIZATION_CLOSURE_SUFFIX,
  POSTGRES_NORMALIZATION_DERIVED_PATTERN,
  POSTGRES_NORMALIZATION_EXCLUDED_TYPE_PATTERN,
  POSTGRES_NORMALIZATION_GROUP_TYPE_PATTERN,
  POSTGRES_NORMALIZATION_ID_COLUMN,
  POSTGRES_NORMALIZATION_KEY_MAXIMUM,
  POSTGRES_NORMALIZATION_LIST_KEY_MINIMUM,
  POSTGRES_NORMALIZATION_MAXIMUM_STEPS,
  POSTGRES_NORMALIZATION_NUMBER_PATTERN,
  POSTGRES_NORMALIZATION_PAIR_MAXIMUM,
  POSTGRES_NORMALIZATION_TOTAL_PATTERN,
  POSTGRES_NORMALIZATION_TOTAL_TYPE_PATTERN,
} from "./postgresql-normalization-candidates.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationCatalog,
  PostgresNormalizationForeignKey,
  PostgresNormalizationTable,
} from "../../postgresql-normalization.types";
import type {
  PostgresNormalizationCandidates,
  PostgresNormalizationRoute,
} from "./postgresql-normalization-candidates.types";

/**
 * Lists what a schema may repeat, from its catalog alone. Every candidate is a guess for the rows to confirm.
 */
@Injectable()
export class PostgresqlNormalizationCandidatesService {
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

  /** Whether two keys to the tree's own table make up the primary key. */
  private isClosureTable({
    foreignKeys,
    name,
    primaryKey = [],
  }: PostgresNormalizationTable): boolean {
    const keys = foreignKeys.filter(
      ({ referencedTable }) =>
        name === `${referencedTable}${POSTGRES_NORMALIZATION_CLOSURE_SUFFIX}`,
    );
    const columns = new Set(keys.flatMap((key) => key.columns));

    return (
      keys.length === 2 &&
      columns.size === primaryKey.length &&
      primaryKey.every((column) => columns.has(column))
    );
  }

  /** Whether `comment_count` counts `comments` or `post_comments`. */
  private isTotalOf(column: string, childTable: string): boolean {
    const counted = column.replace(POSTGRES_NORMALIZATION_TOTAL_PATTERN, "");
    const child = childTable.replace(/^[^.]*\./u, "");

    return `_${pluralize(child)}`.endsWith(`_${pluralize(counted)}`);
  }

  /**
   * The columns of a table that is all key. Elsewhere, independent lists
   * imply a dependency on part of a key.
   */
  private listAllKeyColumns({
    columns,
    uniqueKeys,
  }: PostgresNormalizationTable): string[] {
    const names = columns
      .filter(({ generated }) => !generated)
      .map(({ name }) => name);
    const isAllKey =
      uniqueKeys.length > 0 &&
      uniqueKeys.every(
        (key) =>
          key.length >= POSTGRES_NORMALIZATION_LIST_KEY_MINIMUM &&
          names.every((name) => key.includes(name)),
      );

    return isAllKey ? names : [];
  }

  /** One candidate per closure table, named by its ancestor column. */
  private listClosures(
    tables: readonly PostgresNormalizationTable[],
  ): PostgresNormalizationCandidate[] {
    return this.sortBy(
      tables.filter((table) => this.isClosureTable(table)),
      ({ name }) => name,
    ).flatMap(({ name, primaryKey = [] }) =>
      primaryKey.slice(0, 1).map((column) => ({
        column,
        kind: "derived-column",
        maintained: true,
        table: name,
      })),
    );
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

  /** A determinant gives two candidates when its dependents break different forms. */
  private listDependencies(
    table: PostgresNormalizationTable,
  ): PostgresNormalizationCandidate[] {
    const columns = this.listPlainColumns(table).map(({ name }) => name);
    const keyColumns = new Set(table.uniqueKeys.flat());

    return this.listDeterminants(table).flatMap((determinant) => {
      const isPartOfKey = table.uniqueKeys.some((key) =>
        determinant.every((column) => key.includes(column)),
      );
      const isPartial = (column: string): boolean =>
        isPartOfKey && !keyColumns.has(column);
      const dependents = columns.filter(
        (column) => !determinant.includes(column),
      );

      return (["2NF", "3NF/BCNF"] as const)
        .map((breaks) => ({
          breaks,
          dependents: dependents.filter(
            (column) => isPartial(column) === (breaks === "2NF"),
          ),
          determinant,
          kind: "dependency" as const,
          table: table.name,
        }))
        .filter((candidate) => candidate.dependents.length > 0);
    });
  }

  /** Generated columns, and ones whose comment says they are derived. */
  private listDerivedColumns({
    columns,
    name: table,
  }: PostgresNormalizationTable): PostgresNormalizationCandidate[] {
    return columns
      .filter(
        ({ comment = "", generated }) =>
          generated || POSTGRES_NORMALIZATION_DERIVED_PATTERN.test(comment),
      )
      .map(({ generated, name }) => ({
        column: name,
        kind: "derived-column",
        maintained: generated,
        table,
      }));
  }

  /** Single columns, parts of keys, and pairs, each once and none holding a whole key. */
  private listDeterminants(table: PostgresNormalizationTable): string[][] {
    const columns = this.listDeterminingColumns(table);
    const sources = [
      {
        from: columns,
        size: columns.length > POSTGRES_NORMALIZATION_PAIR_MAXIMUM ? 1 : 2,
      },
      ...this.listKeys(table).map((key) => ({
        from: columns.filter((column) => key.includes(column)),
        size: key.length > POSTGRES_NORMALIZATION_KEY_MAXIMUM ? 2 : key.length,
      })),
    ];
    const determinants = new Map(
      sources.flatMap(({ from, size }) =>
        this.listSubsets(from, size)
          .slice(1)
          .map((determinant) => [JSON.stringify(determinant), determinant]),
      ),
    );

    return this.sortBy(
      [...determinants.values()].filter(
        (determinant) =>
          !table.uniqueKeys.some((key) =>
            key.every((column) => determinant.includes(column)),
          ),
      ),
      (determinant) => [determinant.length, ...determinant].join(" "),
    );
  }

  /** Plain columns of a type that may determine others. */
  private listDeterminingColumns(table: PostgresNormalizationTable): string[] {
    return this.listPlainColumns(table)
      .filter(
        ({ type }) => !POSTGRES_NORMALIZATION_EXCLUDED_TYPE_PATTERN.test(type),
      )
      .map(({ name }) => name);
  }

  /** Each way to split the columns around a determinant. */
  private listIndependentLists(
    table: PostgresNormalizationTable,
  ): PostgresNormalizationCandidate[] {
    const columns = this.listAllKeyColumns(table);
    if (columns.length > POSTGRES_NORMALIZATION_KEY_MAXIMUM) {
      return [];
    }
    const determining = this.listDeterminingColumns(table).filter((column) =>
      columns.includes(column),
    );

    return this.listSubsets(determining)
      .slice(1)
      .flatMap((determinant) => {
        const rest = columns.filter((column) => !determinant.includes(column));

        // The first column stays left, so no split comes back mirrored.
        return this.listSubsets(rest.slice(1))
          .slice(0, -1)
          .map((others) => {
            const left = [...rest.slice(0, 1), ...others];

            return {
              determinant,
              kind: "independent-lists" as const,
              lists: [left, rest.filter((column) => !left.includes(column))],
              table: table.name,
            };
          });
      });
  }

  /** The unique keys, without audit columns. */
  private listKeys({
    columns,
    uniqueKeys,
  }: PostgresNormalizationTable): string[][] {
    return uniqueKeys.map((key) =>
      columns.map(({ name }) => name).filter((name) => key.includes(name)),
    );
  }

  /** Columns holding facts of their own that are no key alone. */
  private listPlainColumns({
    columns,
    uniqueKeys,
  }: PostgresNormalizationTable): PostgresNormalizationTable["columns"] {
    return columns.filter(
      ({ generated, name }) =>
        !generated &&
        !uniqueKeys.some((key) => key.length === 1 && key.includes(name)),
    );
  }

  /** Array and JSON columns, and numbered ones of one name and type. */
  private listRepeatedGroups({
    columns,
    name: table,
  }: PostgresNormalizationTable): PostgresNormalizationCandidate[] {
    const numbered = new Map<string, string[]>();
    for (const { name, type } of columns) {
      const prefix = name.replace(POSTGRES_NORMALIZATION_NUMBER_PATTERN, "");
      if (prefix !== name) {
        const group = JSON.stringify([prefix, type]);
        numbered.set(group, [...(numbered.get(group) ?? []), name]);
      }
    }

    return [
      ...columns
        .filter(({ type }) =>
          POSTGRES_NORMALIZATION_GROUP_TYPE_PATTERN.test(type),
        )
        .map(({ name }) => [name]),
      ...[...numbered.values()].filter((group) => group.length > 1),
    ].map((group) => ({ columns: group, kind: "repeated-group", table }));
  }

  /** Foreign keys whose table a longer route reaches too. */
  private listShortcuts(
    table: PostgresNormalizationTable,
    tables: readonly PostgresNormalizationTable[],
  ): PostgresNormalizationCandidate[] {
    return table.foreignKeys.flatMap((shortcut) =>
      this.findPaths(table, shortcut.referencedTable, tables).map((path) => ({
        columns: shortcut.columns,
        kind: "shortcut-foreign-key",
        path,
        shortcut,
        table: table.name,
      })),
    );
  }

  /** What a table is too wide to test. */
  private listSkipped(
    table: PostgresNormalizationTable,
  ): PostgresNormalizationCandidates["skipped"] {
    return [
      {
        columns: this.listDeterminingColumns(table),
        maximum: POSTGRES_NORMALIZATION_PAIR_MAXIMUM,
        reason: `pairs of determining columns, since more than ${POSTGRES_NORMALIZATION_PAIR_MAXIMUM} columns may determine others`,
      },
      ...this.listKeys(table).map((columns) => ({
        columns,
        maximum: POSTGRES_NORMALIZATION_KEY_MAXIMUM,
        reason: `parts of a key of 3 or more columns, since the key has more than ${POSTGRES_NORMALIZATION_KEY_MAXIMUM} columns`,
      })),
      {
        columns: this.listAllKeyColumns(table),
        maximum: POSTGRES_NORMALIZATION_KEY_MAXIMUM,
        reason: `independent lists, since the key has more than ${POSTGRES_NORMALIZATION_KEY_MAXIMUM} columns`,
      },
    ]
      .filter(({ columns, maximum }) => columns.length > maximum)
      .map(({ columns, reason }) => ({ columns, reason, table: table.name }));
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

  /** Every selection of up to `size` of `columns`, the empty one first. */
  private listSubsets(
    columns: readonly string[],
    size = columns.length,
  ): string[][] {
    let subsets: string[][] = [[]];
    for (const column of columns) {
      subsets = subsets.flatMap((subset) =>
        subset.length < size ? [subset, [...subset, column]] : [subset],
      );
    }
    return this.sortBy(subsets, (subset) =>
      [subset.length, ...subset].join(" "),
    );
  }

  /** What one table may repeat, within itself and then of others. */
  private listTable(
    table: PostgresNormalizationTable,
    tables: readonly PostgresNormalizationTable[],
  ): PostgresNormalizationCandidate[] {
    return [
      ...this.listRepeatedGroups(table),
      ...this.listDerivedColumns(table),
      ...this.listDependencies(table),
      ...this.listIndependentLists(table),
      ...this.listShortcuts(table, tables),
      ...this.listCopiedColumns(table, tables),
      ...this.listStoredTotals(table, tables),
    ];
  }

  /** Every other table in a fixed order, without audit columns or foreign keys to tables not read. */
  private prepareTables(
    tables: readonly PostgresNormalizationTable[],
  ): PostgresNormalizationTable[] {
    const plain = this.sortBy(
      tables.filter((table) => !this.isClosureTable(table)),
      ({ name }) => name,
    );
    const names = new Set(plain.map(({ name }) => name));

    return plain.map((table) => ({
      ...table,
      columns: this.sortBy(
        table.columns.filter(
          ({ name }) => !POSTGRES_NORMALIZATION_AUDIT_COLUMNS.has(name),
        ),
        ({ name }) => name,
      ),
      foreignKeys: this.sortBy(
        table.foreignKeys.filter(
          ({ columns, referencedTable }) =>
            names.has(referencedTable) &&
            !columns.some((column) =>
              POSTGRES_NORMALIZATION_AUDIT_COLUMNS.has(column),
            ),
        ),
        ({ columns, referencedTable }) =>
          [...columns, referencedTable].join(" "),
      ),
      uniqueKeys: this.sortBy(table.uniqueKeys, (key) => key.join(" ")),
    }));
  }

  /** In a fixed locale, so that every machine sorts alike. */
  private sortBy<Item>(
    items: readonly Item[],
    name: (item: Item) => string,
  ): Item[] {
    return items.toSorted((left, right) =>
      name(left).localeCompare(name(right), "en", { numeric: true }),
    );
  }

  // 🌎 Public Methods

  /** The same catalog always gives the same list, in the same order. */
  list(catalog: PostgresNormalizationCatalog): PostgresNormalizationCandidates {
    const tables = this.prepareTables(catalog.tables);

    return {
      candidates: [
        ...this.listClosures(catalog.tables),
        ...tables.flatMap((table) => this.listTable(table, tables)),
      ],
      skipped: tables.flatMap((table) => this.listSkipped(table)),
    };
  }
}
