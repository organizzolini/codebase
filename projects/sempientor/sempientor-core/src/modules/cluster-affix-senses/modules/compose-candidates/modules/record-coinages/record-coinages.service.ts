import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  CandidateNotFoundError,
  CoinageConflictError,
  INSERT_COINAGE_SQL,
  IS_CELL_SQL,
  READ_COINAGE_SQL,
  readCoinageInputSchema,
  recordCoinageInputSchema,
  REVISE_COINAGE_SQL,
  SemanticCellError,
} from "./record-coinages.constants";

import type {
  Coinage,
  Queryable,
  ReadCoinageInput,
  RecordCoinageInput,
  RecordedCoinage,
  RevisedCoinage,
} from "./record-coinages.types";

/**
 * Records an approved candidate as a coinage with the definition a person
 * wrote for it, and reads coinages back. A candidate is recorded once: the
 * same definition again changes nothing and a different one is refused, unless
 * the caller asks to revise it.
 */
@Injectable()
export class RecordCoinagesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Throws if the candidate is a semantic cell, which no coinage may record. */
  private async refuseCell(
    candidateId: string,
    executor: Queryable,
  ): Promise<void> {
    const [row] = await executor.query<{ isCell: boolean }[]>(IS_CELL_SQL, [
      candidateId,
    ]);

    if (row?.isCell === true) throw new SemanticCellError(candidateId);
  }

  // 🌎 Public Methods

  /** A coinage by its id or its candidate, or null when none is recorded; reads through `executor` when given. */
  async readCoinage(
    input: ReadCoinageInput,
    executor: Queryable = this.dataSource,
  ): Promise<Coinage | null> {
    const key = readCoinageInputSchema.parse(input);
    const [coinage] = await executor.query<Coinage[]>(READ_COINAGE_SQL, [
      "id" in key ? key.id : null,
      "candidateId" in key ? key.candidateId : null,
    ]);

    return coinage ?? null;
  }

  /** Records a candidate with its written definition, once, through `executor` (a transaction) when given; throws if the candidate is missing or recorded differently. */
  async recordCoinage(
    input: RecordCoinageInput,
    executor: Queryable = this.dataSource,
  ): Promise<RecordedCoinage> {
    const { candidateId, definition } = recordCoinageInputSchema.parse(input);

    await this.refuseCell(candidateId, executor);

    const inserted = await executor.query<unknown[]>(INSERT_COINAGE_SQL, [
      candidateId,
      definition,
    ]);
    const coinage = await this.readCoinage({ candidateId }, executor);

    if (coinage === null) throw new CandidateNotFoundError(candidateId);
    if (coinage.definition !== definition) {
      throw new CoinageConflictError(candidateId);
    }

    return { ...coinage, created: inserted.length > 0 };
  }

  /** Records a coinage, or replaces its recorded definition with this one; throws if the candidate is missing. */
  async reviseCoinage(input: RecordCoinageInput): Promise<RevisedCoinage> {
    const { candidateId, definition } = recordCoinageInputSchema.parse(input);

    await this.refuseCell(candidateId, this.dataSource);

    const [row] = await this.dataSource.query<{ created: boolean }[]>(
      REVISE_COINAGE_SQL,
      [candidateId, definition],
    );
    const coinage = await this.readCoinage({ candidateId });

    if (coinage === null) throw new CandidateNotFoundError(candidateId);

    const created = row?.created === true;

    return { ...coinage, created, revised: row !== undefined && !created };
  }
}
