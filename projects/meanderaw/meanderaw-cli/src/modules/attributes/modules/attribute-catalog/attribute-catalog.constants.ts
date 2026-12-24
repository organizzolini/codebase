// 🔐 Private Constants

// 🔑 Public Constants

/** Attributes per statement, under Postgres's 65,535 bind-parameter limit. */
export const ATTRIBUTE_WRITE_CHUNK_SIZE = 500;

/** Thrown for a slug that has no attribute and names no value. */
export class UnknownAttributeError extends Error {
  constructor(slug: string) {
    super(`Attribute "${slug}" is not synced and names no value`);
    this.name = "UnknownAttributeError";
  }
}
