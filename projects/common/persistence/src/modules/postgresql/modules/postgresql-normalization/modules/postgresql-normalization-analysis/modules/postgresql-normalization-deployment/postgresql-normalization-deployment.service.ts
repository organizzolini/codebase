import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";

import {
  POSTGRES_NORMALIZATION_ABSENT_REASON,
  POSTGRES_NORMALIZATION_UNLINKED_REASON,
} from "./postgresql-normalization-deployment.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationCatalog,
  PostgresNormalizationScope,
  PostgresNormalizationSkip,
  PostgresNormalizationTable,
} from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationNeed } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.types";
import type {
  PostgresNormalizationDeployedColumns,
  PostgresNormalizationDeployment,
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

  /** Whether every column needed is there. */
  private isDeployed(
    deployedColumns: PostgresNormalizationDeployedColumns,
    needs: readonly PostgresNormalizationNeed[],
  ): boolean {
    return needs.every(({ columns, table }) => {
      const found = deployedColumns.get(table);

      return found !== undefined && columns.every((name) => found.has(name));
    });
  }

  /** Leaves out the columns a dependency decides that are not there, and it when none is. */
  private keepDependents(
    candidate: PostgresNormalizationCandidate,
    deployedColumns: PostgresNormalizationDeployedColumns,
  ): PostgresNormalizationCandidate[] {
    const found = deployedColumns.get(candidate.table);
    if (candidate.kind !== "dependency" || found === undefined) {
      return [candidate];
    }
    const dependents = candidate.dependents.filter((name) => found.has(name));

    return dependents.length === 0 ? [] : [{ ...candidate, dependents }];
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
    deployedColumns: PostgresNormalizationDeployedColumns,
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
      const needs = this.references.listNeeds(candidate);
      if (this.isDeployed(deployedColumns, needs)) {
        tested.push(candidate);
        continue;
      }
      untested.push(candidate);
      const own = needs.filter((need) => need.table === table);
      // What its own table lacks is listed once, for the table.
      if (this.isDeployed(deployedColumns, own)) {
        unlinked.push({
          columns: this.references.listColumns(candidate),
          reason: POSTGRES_NORMALIZATION_UNLINKED_REASON,
          table,
        });
      }
    }

    return { tested, unlinked, untested };
  }

  /** Parts the tables: those there with the columns found, the others without rows. */
  private splitTables(
    tables: readonly PostgresNormalizationTable[],
    deployedColumns: PostgresNormalizationDeployedColumns,
  ): {
    readonly tested: PostgresNormalizationTable[];
    readonly untested: PostgresNormalizationTable[];
  } {
    const tested: PostgresNormalizationTable[] = [];
    const untested: PostgresNormalizationTable[] = [];
    for (const table of tables) {
      const found = deployedColumns.get(table.name);
      if (found === undefined) {
        untested.push(table);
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
    const deployedColumns: PostgresNormalizationDeployedColumns = new Map(
      deployed.tables.map(({ columns, name }) => [
        name,
        new Set(columns.map((column) => column.name)),
      ]),
    );
    const parts = this.splitCandidates(
      candidates.flatMap((candidate) =>
        this.keepDependents(candidate, deployedColumns),
      ),
      deployedColumns,
    );
    const tables = this.splitTables(catalog.tables, deployedColumns);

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
            this.skipTable(
              table,
              deployedColumns.get(table.name),
              deployed.skipped,
            ),
          ),
          ...parts.unlinked,
        ],
      },
    };
  }
}
