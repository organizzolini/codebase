// 🏷️ Types

/** What one judging request did. */
export interface JudgedBatch {
  /** Readings the request carried, rated or not. */
  readonly attempted: number;

  /** Readings the reply rated and the run recorded. */
  readonly judged: number;

  /** Ids of the readings the reply left unrated. */
  readonly unrated: readonly string[];
}

/** A reading with its composed gloss and the word nearest it. */
export interface PendingReading {
  readonly form: string;
  readonly gloss: null | string;
  readonly id: string;
  readonly nearestLemma: null | string;
  readonly nearestSimilarity: null | number;
}

/** What one placing batch did. */
export interface PlacedBatch {
  /** Readings placed. */
  readonly count: number;

  /** The id of the last reading placed, null when none was. */
  readonly last: null | string;
}

/** A rating the reply gave one reading. */
export interface RatedReading {
  readonly id: string;
  readonly rating: number;
  readonly verdict: string;
}
