// 🏷️ Types

/** The ids of the groups facts are measured over. */
export interface FactsGroups {
  /** The group of one local day's filters. */
  readonly day: string;

  /** The group of one tag's filters. */
  readonly tag: string;
}
