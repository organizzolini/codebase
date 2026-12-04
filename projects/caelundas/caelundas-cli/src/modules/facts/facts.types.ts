// 🏷️ Types

/** One local day, alone or with one tag, and what its events measure. */
export interface FactsCell {
  /** The local day, as `YYYY-MM-DD`. */
  readonly day: string;

  /** Each measure's slug and value; a measure that is zero or absent is left out. */
  readonly measurements: ReadonlyMap<string, number>;

  /** The tag, or null for the day alone. */
  readonly tagId: null | string;
}

/** One grouped row as Postgres returns it, every number as text or float. */
export interface FactsCellRow {
  readonly day: string;
  readonly events: string;
  readonly firstStart: number;
  readonly lastStart: number;
  readonly minutes: null | string;
  readonly perfective: string;
  readonly progressive: string;
  readonly tagId?: null | string;
}

/** The ids of the groups facts are measured over. */
export interface FactsGroups {
  /** The group of one local day's filters. */
  readonly day: string;

  /** The group of one tag's filters. */
  readonly tag: string;
}
