// 🏷️ Types

/** What a page of events is read from, and what its sort orders by. */
export interface EventPageSource {
  /** The events' `from` clause, over `e`. */
  from: string;
  /** The term each sort field orders by, by its name. */
  terms: ReadonlyMap<string, string>;
}
