import { z } from "zod";

import { MAXIMUM_POOL } from "../../../compose-candidates/modules/similar-senses/similar-senses.constants";

import { operandsSchema } from "./modules/probe-points/probe-points.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** Fewest axes: one axis is a line, not a space. */
export const MINIMUM_AXES = 2;

/** Most axes: a handful a person can hold in mind. */
export const MAXIMUM_AXES = 5;

/** Most senses in a domain, and its candidate pool. */
export const MAXIMUM_DOMAIN_SIZE = MAXIMUM_POOL;

/** Senses in a domain when no size is given. */
export const DEFAULT_DOMAIN_SIZE = 300;

/** Longest axis name. */
export const MAXIMUM_NAME_LENGTH = 40;

/** A named axis: its positive pole and its negative pole. */
export const axisSchema = z.strictObject({
  name: z.string().trim().min(1).max(MAXIMUM_NAME_LENGTH),
  negative: operandsSchema,
  positive: operandsSchema,
});

/** The seeds, axes, size and part of speech of a domain. */
export const reduceDomainInputSchema = z.strictObject({
  axes: z
    .array(axisSchema)
    .min(MINIMUM_AXES)
    .max(MAXIMUM_AXES)
    .refine(
      (axes) =>
        new Set(axes.map(({ name }) => name.toLowerCase())).size ===
        axes.length,
      { error: "Axis names must be unique, ignoring case." },
    ),
  partOfSpeech: z.string().min(1).optional(),
  seeds: operandsSchema,
  size: z.int().min(1).max(MAXIMUM_DOMAIN_SIZE).default(DEFAULT_DOMAIN_SIZE),
});

/** The domain senses' words and vectors, nearest first. */
export const DOMAIN_SENSES_SQL = `select s.id as "senseId", w.lemma,
       w.part_of_speech as "partOfSpeech", s.gloss, s.embedding::text as vector
  from senses s join words w on w.id = s.word_id
 where s.id = any($1::uuid[])
 order by array_position($1::uuid[], s.id)`;

/** Pole points nearer than this are too alike to give an axis. */
export const MINIMUM_POLE_SEPARATION = 0.05;

/** A domain with no sense: none nearest the seeds has the part of speech. */
export class EmptyDomainError extends Error {
  constructor(partOfSpeech: string, size: number) {
    super(
      `None of the ${MAXIMUM_DOMAIN_SIZE} candidates nearest the seeds is a "${partOfSpeech}", so a domain of ${size} has no sense; try other seeds or another part of speech.`,
    );
    this.name = "EmptyDomainError";
  }
}

/** An axis whose poles coincide, so it has no direction. */
export class ZeroAxisError extends Error {
  constructor(name: string) {
    super(`The poles of the axis "${name}" coincide; it has no direction.`);
    this.name = "ZeroAxisError";
  }
}
