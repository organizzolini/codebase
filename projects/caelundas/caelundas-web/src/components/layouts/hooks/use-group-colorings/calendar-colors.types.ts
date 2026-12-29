// 🏷️ Types

/**
 * An attribute key, its color and its name.
 */
export interface EventColorRule {
  color: string;
  label: string;
  /** A value, or an attribute with any of its values. */
  path: string;
  without?: string;
}
