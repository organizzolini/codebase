// 🏷️ Types

/**
 * A command's subject flags; a subject slug may be qualified as
 * `<category>/<subject>`.
 */
export interface SubjectSelectors {
  /** Category slugs: every subject of each, in `order`. */
  readonly categorySlugs: readonly string[];

  /** Subject slugs, each optionally qualified as `<category>/<subject>`. */
  readonly subjectSlugs: readonly string[];
}
