import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  CandidateNotFoundError,
  CoinageConflictError,
  INSERT_COINAGE_SQL,
  READ_COINAGE_SQL,
  readCoinageInputSchema,
  recordCoinageInputSchema,
  REVISE_COINAGE_SQL,
} from "./record-coinages.constants";

import type {
  Coinage,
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

  // 🌎 Public Methods

  /** A coinage by its id or its candidate, or null when none is recorded. */
  async readCoinage(input: ReadCoinageInput): Promise<Coinage | null> {
    const key = readCoinageInputSchema.parse(input);
    const [coinage] = await this.dataSource.query<Coinage[]>(READ_COINAGE_SQL, [
      "id" in key ? key.id : null,
      "candidateId" in key ? key.candidateId : null,
    ]);

    return coinage ?? null;
  }

  /** Records a candidate with its written definition, once; throws if the candidate is missing or recorded differently. */
  async recordCoinage(input: RecordCoinageInput): Promise<RecordedCoinage> {
    const { candidateId, definition } = recordCoinageInputSchema.parse(input);
    const inserted = await this.dataSource.query<unknown[]>(
      INSERT_COINAGE_SQL,
      [candidateId, definition],
    );
    const coinage = await this.readCoinage({ candidateId });

    if (coinage === null) throw new CandidateNotFoundError(candidateId);
    if (coinage.definition !== definition) {
      throw new CoinageConflictError(candidateId);
    }

    return { ...coinage, created: inserted.length > 0 };
  }

  /** Records a coinage, or replaces its recorded definition with this one; throws if the candidate is missing. */
  async reviseCoinage(input: RecordCoinageInput): Promise<RevisedCoinage> {
    const { candidateId, definition } = recordCoinageInputSchema.parse(input);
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
