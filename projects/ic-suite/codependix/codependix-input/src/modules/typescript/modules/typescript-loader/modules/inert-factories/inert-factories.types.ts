// 🏷️ Types

/** One import of a project, and the starts of an application waiting on it. */
export interface InertImport {
  /** What lets each waiting start go on; emptied once the file is imported. */
  readonly waiting: Set<(standIn: unknown) => void>;
}
