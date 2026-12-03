// 🏷️ Types

import type { SubjectReference } from "@codebase/affirmancy-db";

/** A subject a command chose: its reference, name and slug. */
export interface SelectedSubject extends SubjectReference {
  readonly name: string;
  readonly slug: string;
}

/**
 * A command's subject flags; a subject slug may be qualified as
 * `<type>/<subject>`.
 */
export interface SubjectSelectors {
  /** Subject slugs, each optionally qualified as `<type>/<subject>`. */
  readonly subjectSlugs: readonly string[];

  /** Subject types: every subject of each, in `rank`. */
  readonly typeNames: readonly string[];
}
