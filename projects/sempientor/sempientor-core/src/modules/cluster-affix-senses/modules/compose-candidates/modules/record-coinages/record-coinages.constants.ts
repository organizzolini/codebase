import { z } from "zod";

// 🔐 Private Constants

/** A uuid, which the database stores as the key of a row. */
const idSchema = z.uuid();

// 🔑 Public Constants

/** A candidate to record, with the definition a person wrote for it. */
export const recordCoinageInputSchema = z.strictObject({
  candidateId: idSchema,
  definition: z.string().trim().min(1),
});

/** A coinage to read, by its id or its candidate. */
export const readCoinageInputSchema = z.union([
  z.strictObject({ id: idSchema }),
  z.strictObject({ candidateId: idSchema }),
]);

// $1 candidate. A semantic cell has no word to record a coinage for.
/** Whether a candidate is an empty semantic cell. */
export const IS_CELL_SQL = `
  select exists (select 1 from semantic_cells where candidate_id = $1) as "isCell"`;

// $1 candidate, $2 definition. Records once per candidate; no row returns when the candidate is missing or already recorded.
/** Inserts a coinage for an existing candidate, keeping any already recorded. */
export const INSERT_COINAGE_SQL = `
  insert into coinages (candidate_id, definition)
  select c.id, $2 from candidates c where c.id = $1
  on conflict on constraint coinages_candidate do nothing
  returning id`;

// $1 candidate, $2 definition. Records, or replaces a different definition; no row returns when nothing changed or the candidate is missing.
/** Inserts a coinage, or replaces a differing definition. */
export const REVISE_COINAGE_SQL = `
  insert into coinages (candidate_id, definition)
  select c.id, $2 from candidates c where c.id = $1
  on conflict on constraint coinages_candidate
  do update set definition = excluded.definition, updated_at = now()
   where coinages.definition is distinct from excluded.definition
  returning (xmax = 0) as created`;

// $1 coinage id, $2 candidate id; one of them is null.
/** A coinage with the form its candidate spells. */
export const READ_COINAGE_SQL = `
  select k.id, k.candidate_id as "candidateId", k.definition, c.form
    from coinages k
    join candidates c on c.id = k.candidate_id
   where k.id = $1::uuid or k.candidate_id = $2::uuid`;

/** A candidate that does not exist cannot become a coinage. */
export class CandidateNotFoundError extends Error {
  constructor(candidateId: string) {
    super(`Candidate ${candidateId} does not exist.`);
    this.name = "CandidateNotFoundError";
  }
}

/** A candidate already recorded with a different definition. */
export class CoinageConflictError extends Error {
  constructor(candidateId: string) {
    super(
      `Candidate ${candidateId} is already a coinage with a different definition.`,
    );
    this.name = "CoinageConflictError";
  }
}

/** A semantic cell cannot become a coinage until a word is proposed for it. */
export class SemanticCellError extends Error {
  constructor(candidateId: string) {
    super(
      `Candidate ${candidateId} is a semantic cell, which has no word yet, so it cannot be a coinage.`,
    );
    this.name = "SemanticCellError";
  }
}
