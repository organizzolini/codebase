import { Injectable } from "@nestjs/common";

import {
  POSTGRES_NORMALIZATION_AUDIT_COLUMNS,
  POSTGRES_NORMALIZATION_LIST_KEY_MINIMUM,
} from "../../../postgresql-normalization-candidates/postgresql-normalization-candidates.constants";
import { POSTGRES_NORMALIZATION_EMPTY_REASON } from "../../../postgresql-normalization-query/postgresql-normalization-query.constants";
import { POSTGRES_NORMALIZATION_CONFIRMED_GRADES } from "../../postgresql-normalization-report.constants";

import { POSTGRES_NORMALIZATION_BROKEN_FORMS } from "./postgresql-normalization-form.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationTable,
  PostgresNormalizationUnjudged,
} from "../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationBrokenForm,
  PostgresNormalizationEvidence,
  PostgresNormalizationVerdict,
} from "./postgresql-normalization-form.types";

/**
 * Names the normal form up to which a table breaks no rule. It is a ceiling: what was not found may still be there.
 */
@Injectable()
export class PostgresqlNormalizationFormService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What one candidate leaves, were it true. A shortcut follows from the first key of its path. */
  private breakForms(
    table: PostgresNormalizationTable,
    candidate: PostgresNormalizationCandidate,
  ): PostgresNormalizationBrokenForm[] {
    if (candidate.kind === "dependency") {
      return this.breakFormsBy(
        table,
        candidate.determinant,
        candidate.dependents,
      );
    }
    if (candidate.kind === "shortcut-foreign-key") {
      return this.breakFormsBy(
        table,
        candidate.path.slice(0, 1).flatMap(({ columns }) => columns),
        candidate.columns,
      );
    }

    return candidate.kind === "independent-lists" ? ["BCNF"] : [];
  }

  /** What columns determined by others leave; a whole key may determine all. */
  private breakFormsBy(
    { uniqueKeys }: PostgresNormalizationTable,
    determinant: readonly string[],
    dependents: readonly string[],
  ): PostgresNormalizationBrokenForm[] {
    if (
      uniqueKeys.some((key) =>
        key.every((column) => determinant.includes(column)),
      )
    ) {
      return [];
    }

    const isPartOfKey = uniqueKeys.some((key) =>
      determinant.every((column) => key.includes(column)),
    );
    const keyColumns = new Set(uniqueKeys.flat());

    return dependents
      .filter((column) => !determinant.includes(column))
      .map((column) => {
        if (keyColumns.has(column)) {
          return "3NF";
        }

        return isPartOfKey ? "1NF" : "2NF";
      });
  }

  /** Whether independent lists may hide: only where every key holds every column. */
  private canHoldLists({
    columns,
    uniqueKeys,
  }: PostgresNormalizationTable): boolean {
    return uniqueKeys.every(
      (key) =>
        key.length >= POSTGRES_NORMALIZATION_LIST_KEY_MINIMUM &&
        columns.every(
          ({ generated, name }) =>
            generated ||
            POSTGRES_NORMALIZATION_AUDIT_COLUMNS.has(name) ||
            key.includes(name),
        ),
    );
  }

  /** The lowest form that the confirmed findings leave. */
  private findBroken({
    findings,
    table,
  }: PostgresNormalizationEvidence):
    | PostgresNormalizationBrokenForm
    | undefined {
    const broken = new Set(
      findings
        .filter(
          ({ doubts, grade }) =>
            doubts === undefined &&
            POSTGRES_NORMALIZATION_CONFIRMED_GRADES.has(grade),
        )
        .flatMap(({ candidate }) => this.breakForms(table, candidate)),
    );

    return POSTGRES_NORMALIZATION_BROKEN_FORMS.find((form) => broken.has(form));
  }

  /** Why nothing can be said of a table, whatever was found. */
  private findUnjudged({
    schemaOnly,
    skipped,
    table,
  }: PostgresNormalizationEvidence): PostgresNormalizationUnjudged | undefined {
    if (schemaOnly) {
      return "schema only";
    }
    if (table.uniqueKeys.length === 0) {
      return "no unique key";
    }
    if (table.estimatedRows > 0) {
      return undefined;
    }

    // Rows that could not be read are not known to be none.
    return skipped.some(
      ({ columns, reason }) =>
        columns === undefined && reason !== POSTGRES_NORMALIZATION_EMPTY_REASON,
    )
      ? "not tested"
      : "no rows";
  }

  // 🌎 Public Methods

  /** The normal form of a table, or why it has none. */
  judge(evidence: PostgresNormalizationEvidence): PostgresNormalizationVerdict {
    const { skipped, table, undecided } = evidence;
    const unjudged = this.findUnjudged(evidence);
    if (unjudged) {
      return { unjudged };
    }

    const broken = this.findBroken(evidence);
    if (broken) {
      return { normalForm: broken };
    }
    if (skipped.some(({ columns }) => columns === undefined)) {
      return { unjudged: "not tested" };
    }
    if (undecided) {
      return { unjudged: "undecided" };
    }

    return {
      normalForm:
        skipped.length > 0 && this.canHoldLists(table) ? "BCNF" : "4NF",
    };
  }
}
