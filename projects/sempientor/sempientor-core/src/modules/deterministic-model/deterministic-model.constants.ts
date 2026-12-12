// 🔐 Private Constants

// 🔑 Public Constants

/** Numbers one SHA-256 digest yields, four bytes each. */
export const DIGEST_WORDS = 8;

/** Bytes in one digest word. */
export const DIGEST_WORD_BYTES = 4;

/** Distinct values of one digest word. */
export const DIGEST_WORD_RANGE = 2 ** 32;

/** Vector length of the deterministic model, matching the 4096-wide embeddings. */
export const DETERMINISTIC_EMBEDDING_DIMENSIONS = 4096;

/** The model id the deterministic model reports for its embeddings. */
export const DETERMINISTIC_EMBEDDING_MODEL = "deterministic/text-hash";

/** Marks which implementation made an embedding; bump when its vectors change. */
export const DETERMINISTIC_EMBEDDING_VERSION = "deterministic-v1";

/** The model id the deterministic model reports for what it replays. */
export const DETERMINISTIC_GENERATION_MODEL = "deterministic/replay";

/** Marks which implementation replayed a response; bump when its replay changes. */
export const DETERMINISTIC_GENERATION_VERSION = "deterministic-v1";

/** Injection token for the deterministic model's options. */
export const DETERMINISTIC_MODEL_OPTIONS = Symbol(
  "DETERMINISTIC_MODEL_OPTIONS",
);

/** A captured response that is not text, where `generate` needs text. */
export class CapturedResponseNotTextError extends Error {
  constructor(prompt: string) {
    super(`The captured response is not text for the prompt: ${prompt}`);
    this.name = "CapturedResponseNotTextError";
  }
}

/** A prompt with no captured response, which the deterministic model refuses to invent. */
export class MissingCapturedResponseError extends Error {
  constructor(prompt: string) {
    super(`No captured response for the prompt: ${prompt}`);
    this.name = "MissingCapturedResponseError";
  }
}
