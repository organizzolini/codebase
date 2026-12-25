import type { AttributeLevel } from "./modules/attribute-definitions/attribute-definitions.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Attributes per statement, under Postgres's 65,535 bind-parameter limit. */
export const ATTRIBUTE_WRITE_CHUNK_SIZE = 500;

/** The levels, each written before the rows that name it as parent. */
export const ATTRIBUTE_LEVELS: readonly AttributeLevel[] = [
  "root",
  "attribute",
  "value",
];

/** Thrown for a slug that has no attribute and names no value. */
export class UnknownAttributeError extends Error {
  constructor(slug: string) {
    super(`Attribute "${slug}" is not synced and names no value`);
    this.name = "UnknownAttributeError";
  }
}
