// 🏷️ Types

import type {
  readCoinageInputSchema,
  recordCoinageInputSchema,
} from "./record-coinages.constants";
import type { DataSource } from "@codebase/sempientor-db";
import type { z } from "zod";

/** An approved candidate with the definition a person wrote for it. */
export interface Coinage {
  /** The candidate that was approved. */
  readonly candidateId: string;

  /** The written definition, trimmed. */
  readonly definition: string;

  /** The form the candidate spells, which is the coinage's word. */
  readonly form: string;

  /** The coinage's own id. */
  readonly id: string;
}

/** Anything that runs SQL: the connection, or a transaction's manager. */
export type Queryable = Pick<DataSource, "query">;

/** A coinage to find, by its id or by its candidate. */
export type ReadCoinageInput = z.input<typeof readCoinageInputSchema>;

/** A candidate to record with its written definition. */
export type RecordCoinageInput = z.input<typeof recordCoinageInputSchema>;

/** A coinage, and whether this call recorded it. */
export interface RecordedCoinage extends Coinage {
  /** True if this call recorded it, false if already there. */
  readonly created: boolean;
}

/** A coinage, and whether this call recorded or replaced its definition. */
export interface RevisedCoinage extends RecordedCoinage {
  /** True if this call replaced a different recorded definition. */
  readonly revised: boolean;
}
