import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationReferencesService } from "../postgresql-normalization-references/postgresql-normalization-references.service";

import {
  POSTGRES_NORMALIZATION_ABSENT_REASON,
  POSTGRES_NORMALIZATION_UNLINKED_REASON,
} from "./postgresql-normalization-deployment.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationCatalog,
  PostgresNormalizationForeignKey,
  PostgresNormalizationScope,
  PostgresNormalizationSkip,
  PostgresNormalizationTable,
} from "../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationDeployment,
  PostgresNormalizationNeed,
  PostgresNormalizationThere,
} from "./postgresql-normalization-deployment.types";

/**
 * Matches the schema a branch proposes with a deployed one, by table and column name, so that no test names what is not there.
 */
@Injectable()
export class PostgresqlNormalizationDeploymentService {
  // 🏗 Dependency Injection

  constructor(
    private readonly references: PostgresqlNormalizationReferencesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What following a foreign key from `table` reads. */
  private followKey(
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

  /** Whether every column needed is there. */
  private isThere(
    there: PostgresNormalizationThere,
    needs: readonly PostgresNormalizationNeed[],
  ): boolean {
    return needs.every(({ columns, table }) => {
      const found = there.get(table);

      return found !== undefined && columns.every((name) => found.has(name));
    });
  }

  /** The columns that testing a candidate reads, by table. */
  private listNeeds(
    candidate: PostgresNormalizationCandidate,
  ): PostgresNormalizationNeed[] {
    const { table } = candidate;
    const own = { columns: this.references.listColumns(candidate), table };
    if ("determinant" in candidate) {
      return [own, { columns: candidate.determinant, table }];
    }
    if (candidate.kind === "copied-parent-column") {
      const { column, foreignKey } = candidate;

      return [
        own,
        { columns: [column], table: foreignKey.referencedTable },
        ...this.followKey(table, foreignKey),
      ];
    }
    if (candidate.kind === "stored-total") {
      return [own, ...this.followKey(candidate.childTable, candidate.childKey)];
    }
    if (candidate.kind !== "shortcut-foreign-key") {
      return [own];
    }

    const { path, shortcut } = candidate;

    return [
      ...this.followKey(table, shortcut),
      // Each step starts where the one before it ended.
      ...path.flatMap((key, step) =>
        this.followKey(path[step - 1]?.referencedTable ?? table, key),
      ),
    ];
  }

  /** Why a table, or some of its columns, cannot be tested. None when all of it can. */
  private skipTable(
    { columns, name: table }: PostgresNormalizationTable,
    found: ReadonlySet<string> | undefined,
    unreadable: readonly PostgresNormalizationSkip[],
  ): PostgresNormalizationSkip[] {
    const reason = POSTGRES_NORMALIZATION_ABSENT_REASON;
    if (found === undefined) {
      const known = unreadable.filter((entry) => entry.table === table);

      return known.length > 0 ? known : [{ reason, table }];
    }
    const missing = columns
      .map(({ name }) => name)
      .filter((name) => !found.has(name));

    return missing.length > 0 ? [{ columns: missing, reason, table }] : [];
  }

  /** Parts the candidates, and lists those that only another table keeps from being tested. */
  private splitCandidates(
    candidates: readonly PostgresNormalizationCandidate[],
    there: PostgresNormalizationThere,
  ): {
    readonly tested: PostgresNormalizationCandidate[];
    readonly unlinked: PostgresNormalizationSkip[];
    readonly untested: PostgresNormalizationCandidate[];
  } {
    const tested: PostgresNormalizationCandidate[] = [];
    const unlinked: PostgresNormalizationSkip[] = [];
    const untested: PostgresNormalizationCandidate[] = [];
    for (const candidate of candidates) {
      const { table } = candidate;
      const needs = this.listNeeds(candidate);
      if (this.isThere(there, needs)) {
        tested.push(candidate);
        continue;
      }
      untested.push(candidate);
      const own = needs.filter((need) => need.table === table);
      // What its own table lacks is listed once, for the table.
      if (this.isThere(there, own)) {
        unlinked.push({
          columns: this.references.listColumns(candidate),
          reason: POSTGRES_NORMALIZATION_UNLINKED_REASON,
          table,
        });
      }
    }

    return { tested, unlinked, untested };
  }

  /** Makes two candidates of a dependency when only some of the columns it decides are there. */
  private splitDependents(
    candidate: PostgresNormalizationCandidate,
    there: PostgresNormalizationThere,
  ): PostgresNormalizationCandidate[] {
    const found = there.get(candidate.table);
    if (candidate.kind !== "dependency" || found === undefined) {
      return [candidate];
    }
    const { dependents } = candidate;

    return [
      dependents.filter((name) => found.has(name)),
      dependents.filter((name) => !found.has(name)),
    ]
      .filter((part) => part.length > 0)
      .map((part) => ({ ...candidate, dependents: part }));
  }

  /** Parts the tables: those there with the columns found, the others without rows. */
  private splitTables(
    tables: readonly PostgresNormalizationTable[],
    there: PostgresNormalizationThere,
  ): {
    readonly tested: PostgresNormalizationTable[];
    readonly untested: PostgresNormalizationTable[];
  } {
    const tested: PostgresNormalizationTable[] = [];
    const untested: PostgresNormalizationTable[] = [];
    for (const table of tables) {
      const found = there.get(table.name);
      if (found === undefined) {
        untested.push({ ...table, estimatedRows: 0 });
      } else {
        tested.push({
          ...table,
          columns: table.columns.filter(({ name }) => found.has(name)),
        });
      }
    }

    return { tested, untested };
  }

  // 🌎 Public Methods

  /** Parts a scope by what `deployed` has and may be read. Its other tables and columns are ignored. */
  split(
    { candidates, catalog, skipped }: PostgresNormalizationScope,
    deployed: PostgresNormalizationCatalog,
  ): PostgresNormalizationDeployment {
    const there: PostgresNormalizationThere = new Map(
      deployed.tables.map(({ columns, name }) => [
        name,
        new Set(columns.map((column) => column.name)),
      ]),
    );
    const parts = this.splitCandidates(
      candidates.flatMap((candidate) => this.splitDependents(candidate, there)),
      there,
    );
    const tables = this.splitTables(catalog.tables, there);

    return {
      tested: {
        candidates: parts.tested,
        catalog: { skipped: catalog.skipped, tables: tables.tested },
        skipped,
      },
      untested: {
        candidates: parts.untested,
        catalog: { skipped: [], tables: tables.untested },
        skipped: [
          ...catalog.tables.flatMap((table) =>
            this.skipTable(table, there.get(table.name), deployed.skipped),
          ),
          ...parts.unlinked,
        ],
      },
    };
  }
}
