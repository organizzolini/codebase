import { Injectable } from "@nestjs/common";

import { POSTGRES_NORMALIZATION_AUDIT_COLUMNS } from "../../../postgresql-normalization-candidates/postgresql-normalization-candidates.constants";
import { POSTGRES_NORMALIZATION_EMPTY_REASON } from "../../../postgresql-normalization-tables/modules/postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationFactsService } from "../postgresql-normalization-facts/postgresql-normalization-facts.service";

import { POSTGRES_NORMALIZATION_FORMS } from "./postgresql-normalization-form.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationForm,
  PostgresNormalizationTable,
  PostgresNormalizationUnjudged,
} from "../../../../postgresql-normalization.types";
import type {
  PostgresNormalizationEvidence,
  PostgresNormalizationVerdict,
} from "./postgresql-normalization-form.types";

/**
 * Names the normal form up to which a table breaks no rule. It is a ceiling: what was not found may still be there.
 */
@Injectable()
export class PostgresqlNormalizationFormService {
  // 🏗 Dependency Injection

  constructor(private readonly facts: PostgresqlNormalizationFactsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What one candidate leaves, were it true. A shortcut follows from the first key of its path. */
  private breakForms(
    table: PostgresNormalizationTable,
    candidate: PostgresNormalizationCandidate,
  ): PostgresNormalizationForm[] {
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

    if (candidate.kind !== "join-dependency") {
      return [];
    }

    return [
      candidate.components.length === 2
        ? "Boyce-Codd Normal Form"
        : "Fourth Normal Form",
    ];
  }

  /** What columns determined by others leave; a whole key may determine all. */
  private breakFormsBy(
    { uniqueKeys }: PostgresNormalizationTable,
    determinant: readonly string[],
    dependents: readonly string[],
  ): PostgresNormalizationForm[] {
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
          return "Third Normal Form";
        }

        return isPartOfKey ? "First Normal Form" : "Second Normal Form";
      });
  }

  /** The lowest form that the confirmed findings leave. */
  private findBroken({
    findings,
    table,
  }: PostgresNormalizationEvidence): PostgresNormalizationForm | undefined {
    const broken = new Set(
      findings
        .filter((finding) => this.facts.isConfirmed(finding))
        .flatMap(({ candidate }) => this.breakForms(table, candidate)),
    );

    return POSTGRES_NORMALIZATION_FORMS.find((form) => broken.has(form));
  }

  /** The highest form that nothing breaks, once no lower one is broken. Single-column keys, or only two columns, leave nothing to split. */
  private findCeiling({
    refuted,
    table,
  }: PostgresNormalizationEvidence): PostgresNormalizationForm {
    const { uniqueKeys } = table;
    if (
      refuted.has("join-dependency") ||
      this.listFacts(table).length <= 2 ||
      uniqueKeys.every((key) => key.length === 1)
    ) {
      return "Fifth Normal Form";
    }

    return uniqueKeys.some((key) => key.length === 1)
      ? "Fourth Normal Form"
      : "Boyce-Codd Normal Form";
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

  /** Whether the candidate lies within one table, whose rows may contradict it. */
  private isRule({ kind }: PostgresNormalizationCandidate): boolean {
    return kind === "dependency" || kind === "join-dependency";
  }

  /** Whether a dependency or a join may be there, and the rows neither show nor contradict any. */
  private isUndecided({
    candidates,
    findings,
    refuted,
    table,
  }: PostgresNormalizationEvidence): boolean {
    const keyColumns = new Set(table.uniqueKeys.flat());
    const open = this.listFacts(table).filter((name) => !keyColumns.has(name));

    return (
      // Of two columns of no key one may decide the other, though their types may leave nothing to try.
      (open.length > 1 ||
        candidates.some((candidate) => this.isRule(candidate))) &&
      refuted.size === 0 &&
      !findings.some(({ candidate }) => this.isRule(candidate))
    );
  }

  /** The columns that hold facts of their own. */
  private listFacts({ columns }: PostgresNormalizationTable): string[] {
    return columns
      .filter(
        ({ generated, name }) =>
          !generated && !POSTGRES_NORMALIZATION_AUDIT_COLUMNS.has(name),
      )
      .map(({ name }) => name);
  }

  // 🌎 Public Methods

  /** The normal form of a table, or why it has none. */
  judge(evidence: PostgresNormalizationEvidence): PostgresNormalizationVerdict {
    const { skipped } = evidence;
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
    if (this.isUndecided(evidence)) {
      return { unjudged: "undecided" };
    }

    return { normalForm: this.findCeiling(evidence) };
  }
}
