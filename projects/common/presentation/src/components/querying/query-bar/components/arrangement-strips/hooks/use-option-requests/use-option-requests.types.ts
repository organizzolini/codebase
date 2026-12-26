// 🏷️ Types

/** The unread attributes, those that failed, and what reads them. */
export interface UseOptionRequestsOptions {
  failedAttributes: readonly string[];
  onLoadOptions: ((attribute: string) => void) | undefined;
  /** The attributes still without values. */
  unloaded: ReadonlySet<string>;
}

/** What asks for an attribute's values. */
export interface UseOptionRequestsResult {
  load: (attribute: string) => void;
}
