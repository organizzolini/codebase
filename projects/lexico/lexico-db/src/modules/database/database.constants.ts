import type { ValueTransformer } from "typeorm";

// 🔐 Private Constants

// 🔑 Public Constants

// Database packages use the domain name as their shared Postgres project key.
export const DATABASE_PROJECT = "lexico-db".replace(/-db$/u, "");

/** Reads bigint columns as numbers; Postgres sends them as strings. */
export const BIGINT_NUMBER_TRANSFORMER = {
  from: (value: null | number | string): null | number =>
    value === null ? null : Number(value),
  to: (value: unknown): unknown => value,
} satisfies ValueTransformer;
