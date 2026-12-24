// 🔐 Private Constants

// 🔑 Public Constants

/** Lemmas read, and sent to the model, at a time. */
export const EMBEDDINGS_BATCH_SIZE = 500;

// The model allows 32,768 tokens; this stays inside 8,192 even at a token a character.
/** Most characters of one lemma's text. */
export const EMBEDDING_TEXT_MAXIMUM_CHARACTERS = 8000;

/** What stands between two translations in a text. */
export const TRANSLATION_SEPARATOR = "; ";
