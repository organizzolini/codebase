// 🏷️ Types

/** One tag as the catalog describes it, before it has an id. */
export interface TagDefinition {
  readonly documentationUrl: null | string;
  readonly formula: null | string;
  /** The characteristic key, `rows` or `columns`; null for a group or value. */
  readonly key: null | string;
  readonly kind: TagKind;
  readonly name: string;
  readonly note: null | string;
  readonly parentSlug: null | string;
  /** Its slugs from the root, joined by `_`. */
  readonly path: string;
  readonly slug: string;
  readonly value: null | number;
}

/**
 * A tag's kind: a `group` of tags, a yes/no `flag`, a `number` with value tags, or one `value`.
 */
export type TagKind = "flag" | "group" | "number" | "value";
