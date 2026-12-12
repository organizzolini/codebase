// 🔐 Private Constants

// 🔑 Public Constants

/** Lowercase uuid that id cursors carry; malformed ones are ignored. */
export const ENTITY_ID_PATTERN =
  /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u;

/** Most ids one load binds, under Postgres's 65,535-parameter cap. */
export const LOAD_CHUNK_SIZE = 1000;
