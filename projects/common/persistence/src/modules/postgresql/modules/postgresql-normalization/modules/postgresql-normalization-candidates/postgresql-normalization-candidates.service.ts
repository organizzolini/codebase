import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationReferencesService } from "./modules/postgresql-normalization-references/postgresql-normalization-references.service";
import {
  POSTGRES_NORMALIZATION_AUDIT_COLUMNS,
  POSTGRES_NORMALIZATION_CLOSURE_SUFFIX,
  POSTGRES_NORMALIZATION_DERIVED_PATTERN,
  POSTGRES_NORMALIZATION_EXCLUDED_TYPE_PATTERN,
  POSTGRES_NORMALIZATION_FLAG_TYPE,
  POSTGRES_NORMALIZATION_GROUP_TYPE_PATTERN,
  POSTGRES_NORMALIZATION_KEY_MAXIMUM,
  POSTGRES_NORMALIZATION_KEY_PARTS,
  POSTGRES_NORMALIZATION_LIST_KEY_MINIMUM,
  POSTGRES_NORMALIZATION_LISTS,
  POSTGRES_NORMALIZATION_NUMBER_PATTERN,
  POSTGRES_NORMALIZATION_PAIR_MAXIMUM,
  POSTGRES_NORMALIZATION_PAIRS,
} from "./postgresql-normalization-candidates.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationCatalog,
  PostgresNormalizationTable,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationCandidates } from "./postgresql-normalization-candidates.types";

/**
 * Lists what a schema may repeat, from its catalog alone. Every candidate is a guess for the rows to confirm.
 */
@Injectable()
export class PostgresqlNormalizationCandidatesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly references: PostgresqlNormalizationReferencesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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

  /** A determinant gives two candidates when its dependents break different forms. Flags decide nothing alone, and no other flag. */
  private listDependencies(
    table: PostgresNormalizationTable,
  ): PostgresNormalizationCandidate[] {
    const columns = this.listPlainColumns(table).map(({ name }) => name);
    const flags = this.listFlags(table);
    const keyColumns = new Set(table.uniqueKeys.flat());

    const determinants = this.listDeterminants(table).filter((determinant) =>
      determinant.some((column) => !flags.has(column)),
    );

    return determinants.flatMap((determinant) => {
      const isPartOfKey = table.uniqueKeys.some((key) =>
        determinant.every((column) => key.includes(column)),
      );
      const isPartial = (column: string): boolean =>
        isPartOfKey && !keyColumns.has(column);
      const hasFlag = determinant.some((column) => flags.has(column));
      const dependents = columns.filter(
        (column) =>
          !determinant.includes(column) && !(hasFlag && flags.has(column)),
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

  /** Flags set from one default agree without a rule, and no design keys a table by them. */
  private listFlags({ columns }: PostgresNormalizationTable): Set<string> {
    return new Set(
      columns
        .filter(({ type }) => type === POSTGRES_NORMALIZATION_FLAG_TYPE)
        .map(({ name }) => name),
    );
  }

  /** Each way to split the columns around a determinant that is not all flags. */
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
    const flags = this.listFlags(table);

    return this.listSubsets(determining)
      .filter((determinant) => determinant.some((column) => !flags.has(column)))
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

  /** What a table is too wide to test. */
  private listSkipped(
    table: PostgresNormalizationTable,
  ): PostgresNormalizationCandidates["skipped"] {
    return [
      {
        columns: this.listDeterminingColumns(table),
        maximum: POSTGRES_NORMALIZATION_PAIR_MAXIMUM,
        reason: `${POSTGRES_NORMALIZATION_PAIRS}, since more than ${POSTGRES_NORMALIZATION_PAIR_MAXIMUM} columns may determine others`,
      },
      ...this.listKeys(table).map((columns) => ({
        columns,
        maximum: POSTGRES_NORMALIZATION_KEY_MAXIMUM,
        reason: `${POSTGRES_NORMALIZATION_KEY_PARTS}, since the key has more than ${POSTGRES_NORMALIZATION_KEY_MAXIMUM} columns`,
      })),
      {
        columns: this.listAllKeyColumns(table),
        maximum: POSTGRES_NORMALIZATION_KEY_MAXIMUM,
        reason: `${POSTGRES_NORMALIZATION_LISTS}, since the key has more than ${POSTGRES_NORMALIZATION_KEY_MAXIMUM} columns`,
      },
    ]
      .filter(({ columns, maximum }) => columns.length > maximum)
      .map(({ columns, reason }) => ({ columns, reason, table: table.name }));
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
      ...this.references.list(table, tables),
    ];
  }

  /** Every table that is no closure table, in a fixed order, without audit columns or foreign keys to tables not read. */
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
    return items.toSorted((left, right) => {
      const [first, second] = [name(left), name(right)];

      // `a1` and `a01` are equal as numbers.
      return (
        first.localeCompare(second, "en", { numeric: true }) ||
        Number(first > second) - Number(first < second)
      );
    });
  }

  // 🌎 Public Methods

  /** The same catalog always gives the same list, in the same order. */
  list(catalog: PostgresNormalizationCatalog): PostgresNormalizationCandidates {
    const tables = this.prepareTables(catalog.tables);
    const candidates = this.listClosures(catalog.tables);
    for (const table of tables) {
      candidates.push(...this.listTable(table, tables));
    }

    return {
      candidates,
      skipped: tables.flatMap((table) => this.listSkipped(table)),
    };
  }
}
