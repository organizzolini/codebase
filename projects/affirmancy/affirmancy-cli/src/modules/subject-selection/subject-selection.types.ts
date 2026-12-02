// 🏷️ Types

/**
 * What a command's subject flags asked for. A subject slug is unique only
 * within its category, so it may be qualified as `<category>/<subject>`.
 */
export interface SubjectSelectors {
  /** Category slugs: every subject of each, in `order`. */
  readonly categorySlugs: readonly string[];

  /** Subject slugs, each optionally qualified as `<category>/<subject>`. */
  readonly subjectSlugs: readonly string[];
}
