import type { ValueTransformer } from "typeorm";

// 🔐 Private Constants

// 🔑 Public Constants

// Database packages use the domain name as their shared Postgres project key.
export const DATABASE_PROJECT = "meanderaw-db".replace(/-db$/u, "");

// Not the migration lock's 7361040911, and past the `int4` range of `hashtext` locks.
/** The advisory lock every writer of meanders takes. */
export const MEANDER_WRITE_LOCK_KEY = 7_361_040_912;

/** A Postgres `bigint` as `number`, which meanders never outgrow. */
export const BIGINT_NUMBER_TRANSFORMER: ValueTransformer = {
  from: (value: null | string): null | number =>
    value === null ? null : Number(value),
  to: (value: null | number): null | number => value,
};
