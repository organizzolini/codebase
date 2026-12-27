// 🏷️ Types

/** One import of a project, and the starts of an application waiting on it. */
export interface InertImport {
  /** Told why a promise of the project's code failed that nothing handles. */
  readonly onRejection: OnRejection;
  /** What lets each waiting start go on; emptied once the file is imported. */
  readonly waiting: Set<(standIn: unknown) => void>;
}

/** What hears of a rejection that nothing handles. */
export type OnRejection = (reason: unknown) => void;
