import type { EventFilterOption } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

// 🏷️ Types

/**
 * A tag under several parents: a note and a title.
 */
export interface AlsoUnder {
  /**
   * The short note, such as "also Benefic".
   */
  text: string;
  /**
   * The full paths, for the note's title.
   */
  title: string;
}

/**
 * What a tag's row needs to describe itself.
 */
export interface UseFilterTagEditorResult {
  /**
   * Describes where else a tag under several parents sits; none otherwise.
   */
  describeAlsoUnder: (item: EventFilterOption) => AlsoUnder | undefined;
}
