// 🏷️ Types

/** The query's value of a search, and what writes it. */
export interface UseSearchTextParameters {
  current: string;
  /**
   * Writes to the latest query; returns what it then holds, if changed.
   */
  write: (text: string) => string | undefined;
}

/** A search box's text and what changes it. */
export interface UseSearchTextResult {
  onSubmit: () => void;
  onType: (text: string) => void;
  text: string;
}
