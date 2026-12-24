import type { ValueTransformer } from "typeorm";

// TypeORM's type omits `identity`, which its migrations and schema diff read.
declare module "typeorm" {
  function Generated(strategy: "identity"): PropertyDecorator;
}

// 🔐 Private Constants

// 🔑 Public Constants

// Database packages use the domain name as their shared Postgres project key.
export const DATABASE_PROJECT = "meanderaw-db".replace(/-db$/u, "");

/** Rows per `saveAll` statement, under Postgres's 65,535 bind-parameter limit. */
export const MEANDER_INSERT_CHUNK_SIZE = 500;

/** Bridge rows per `INSERT`, carried as three arrays. */
export const CHARACTERISTIC_INSERT_CHUNK_SIZE = 50_000;

// Not the migration lock's 7361040911, and past the `int4` range of `hashtext` locks.
/** The advisory lock every writer of meanders takes. */
export const MEANDER_WRITE_LOCK_KEY = 7_361_040_912;

/** The generated edge entity of `Tag`, which names no class. */
export const TAG_EDGE_ENTITY = "TagEdge";

/** A Postgres `bigint` as `number`, which meanders never outgrow. */
export const BIGINT_NUMBER_TRANSFORMER: ValueTransformer = {
  from: (value: null | string): null | number =>
    value === null ? null : Number(value),
  to: (value: null | number): null | number => value,
};

/**
 * Thrown when a record holds a characteristic the catalog has no row for, so
 * its bridge row has no id to point at. The draw run syncs the catalog first.
 */
export class UnknownCharacteristicError extends Error {
  constructor(key: string) {
    super(
      `Characteristic "${key}" has no catalog row; sync the catalog before saving meanders that hold it`,
    );
    this.name = "UnknownCharacteristicError";
  }
}
