// 🔐 Private Constants

// 🔑 Public Constants

/** Tags per statement, under Postgres's 65,535 bind-parameter limit. */
export const TAG_WRITE_CHUNK_SIZE = 500;

/** Thrown for a slug that has no tag and names no value. */
export class UnknownTagError extends Error {
  constructor(slug: string) {
    super(`Tag "${slug}" is not synced and names no value`);
    this.name = "UnknownTagError";
  }
}
