import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** Largest sense position a reference may name: a Postgres `int`. */
export const MAXIMUM_POSITION = 2_147_483_647;

/** A sense by id or as `lemma[#pos][#position]`, and a signed weight. */
export const operandSchema = z.strictObject({
  sense: z.string().min(1),
  weight: z
    .number()
    .refine((weight) => Number.isFinite(weight) && weight !== 0, {
      error: "A weight must be a finite number other than zero.",
    })
    .default(1),
});

/** Most operands a point may combine. */
export const MAXIMUM_OPERANDS = 20;

/** One to twenty operands that combine into one point. */
export const operandsSchema = z
  .array(operandSchema)
  .min(1)
  .max(MAXIMUM_OPERANDS);

/** Most matches one probe returns. */
export const MAXIMUM_COUNT = 50;

/** A vector shorter than this is the zero vector. */
export const ZERO_LENGTH = 1e-9;

/** A sum shorter than this share of the weights is zero. */
export const CANCELLATION_RATIO = 1e-3;

/** Longest gloss start quoted when listing candidate senses. */
export const GLOSS_START_LENGTH = 60;

/** The operands, how many matches, and whether operands may match. */
export const probePointsInputSchema = z.strictObject({
  count: z.int().min(1).max(MAXIMUM_COUNT).default(10),
  includeOperands: z.boolean().default(false),
  operands: operandsSchema,
});

/** Lemma, part of speech and gloss of matched senses, closest first. */
export const MATCH_DETAILS_SQL = `select s.id as "senseId",
       ($2::float8[])[array_position($1::uuid[], s.id)] as distance,
       w.lemma, w.part_of_speech as "partOfSpeech", s.gloss
  from senses s join words w on w.id = s.word_id
 where s.id = any($1::uuid[])
 order by array_position($1::uuid[], s.id)`;

/** The senses a `lemma[#pos][#position]` reference may name, in order. */
export const REFERENCE_SENSES_SQL = `select s.id, w.lemma, w.part_of_speech as "partOfSpeech",
       w.etymology_number as "etymologyNumber", s.position, s.gloss
  from senses s join words w on w.id = s.word_id
 where w.lemma = $1 and ($2::text is null or w.part_of_speech = $2)
   and ($3::int is null or s.position = $3)
 order by w.part_of_speech, w.etymology_number, s.position`;

/** The stored vectors of operands the configured model embedded. */
export const OPERAND_VECTORS_SQL = `select id, embedding::text as vector from senses
 where id = any($1::uuid[]) and embedding is not null
   and embedding_model = $2 and embedding_dimensions = $3`;

/** A reference that names several senses, listed so one can be chosen. */
export class AmbiguousSenseError extends Error {
  constructor(reference: string, candidates: readonly string[]) {
    super(
      `"${reference}" names ${candidates.length} senses; use one of:\n${candidates.join("\n")}`,
    );
    this.name = "AmbiguousSenseError";
  }
}

/** An expression that is not `[weight*]id` terms joined by `+` and `-`. */
export class ProbeExpressionError extends Error {
  constructor(reason: string) {
    super(`Cannot read the probe expression: ${reason}.`);
    this.name = "ProbeExpressionError";
  }
}

/** A reference that names no sense. */
export class UnknownSenseError extends Error {
  constructor(reference: string) {
    super(`No sense matches "${reference}".`);
    this.name = "UnknownSenseError";
  }
}

/** A point whose operands cancel, leaving no direction to probe. */
export class ZeroPointError extends Error {
  constructor() {
    super("The operands cancel to the zero vector, which has no direction.");
    this.name = "ZeroPointError";
  }
}
