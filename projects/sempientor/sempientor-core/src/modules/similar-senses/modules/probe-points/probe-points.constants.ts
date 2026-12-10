import { z } from "zod";

// 🔐 Private Constants

const operandSchema = z.strictObject({
  senseId: z.uuid(),
  weight: z
    .number()
    .refine((weight) => Number.isFinite(weight) && weight !== 0)
    .default(1),
});

// 🔑 Public Constants

/** Most operands a point may combine. */
export const MAXIMUM_OPERANDS = 20;

/** Most matches one probe returns. */
export const MAXIMUM_COUNT = 50;

/** A length below this counts as the zero vector. */
export const ZERO_LENGTH = 1e-9;

/** The operands, how many matches, and whether operands may match. */
export const probePointsInputSchema = z.strictObject({
  count: z.int().min(1).max(MAXIMUM_COUNT).default(10),
  includeOperands: z.boolean().default(false),
  operands: z.array(operandSchema).min(1).max(MAXIMUM_OPERANDS),
});

/** Lemma, part of speech and gloss of matched senses, closest first. */
export const MATCH_DETAILS_SQL = `select s.id as "senseId",
       ($2::float8[])[array_position($1::uuid[], s.id)] as distance,
       w.lemma, w.part_of_speech as "partOfSpeech", s.gloss
  from senses s join words w on w.id = s.word_id
 where s.id = any($1::uuid[])
 order by array_position($1::uuid[], s.id)`;

/** The stored vectors of operands the configured model embedded. */
export const OPERAND_VECTORS_SQL = `select id, embedding::text as vector from senses
 where id = any($1::uuid[]) and embedding is not null
   and embedding_model = $2 and embedding_dimensions = $3`;

/** An expression that is not `[weight*]id` terms joined by `+` and `-`. */
export class ProbeExpressionError extends Error {
  constructor(reason: string) {
    super(`Cannot read the probe expression: ${reason}.`);
    this.name = "ProbeExpressionError";
  }
}

/** A point whose operands cancel, leaving no direction to probe. */
export class ZeroPointError extends Error {
  constructor() {
    super("The operands cancel to the zero vector, which has no direction.");
    this.name = "ZeroPointError";
  }
}
