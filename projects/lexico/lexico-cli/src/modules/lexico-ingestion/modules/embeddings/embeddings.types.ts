// 🏷️ Types

/** Which page of lemmas to read. */
export interface LemmaPage {
  /** The last id of the page before. */
  readonly after?: string | undefined;

  /** Only these lemmas. */
  readonly ids?: string[] | undefined;
}

/** A live lemma's translations, and what its vector was made from. */
export interface LemmaTranslations {
  readonly id: string;

  /** Null, as is the hash, without a stored vector. */
  readonly model: null | string;

  readonly textHash: null | string;

  /** In stored order. */
  readonly translations: string[];
}
