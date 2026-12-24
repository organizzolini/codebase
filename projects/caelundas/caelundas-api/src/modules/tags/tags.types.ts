// 🏷️ Types

/** What a tag's menu flags gate. */
export type FacetOperation = "group" | "select" | "sort";

/** Every tag read once: each field and its values. */
export interface TagIndex {
  /** Each field's values, in rank order. */
  children: ReadonlyMap<string, readonly string[]>;
  /** Each tag's id by its key. */
  idByKey: ReadonlyMap<string, string>;
  /** Each tag's key by its id. */
  keyById: ReadonlyMap<string, string>;
  nodes: ReadonlyMap<string, TagNode>;
  /** The path to each tag. */
  paths: ReadonlyMap<string, TagPath>;
  roots: readonly string[];
}

/** One tag as the index holds it. */
export interface TagNode {
  icon: null | string;
  id: string;
  isDefaultGroup: boolean;
  isFilterable: boolean;
  isGroupable: boolean;
  isSelectable: boolean;
  isSortable: boolean;
  key: string;
  label: string;
  name: string;
  note: null | string;
  rank: number;
  section: null | string;
  slug: string;
}

/** The way to a tag: itself, or its field and then it. */
export interface TagPath {
  name: string;
  /** The field's name, then a value's own. */
  names: readonly string[];
  /** A value's field; null for a field. */
  parentId: null | string;
  /** The slugs, joined by `_`. */
  path: string;
  /** Each level's rank, zero-padded, then its slug, joined by `_`. */
  rankPath: string;
  tagKey: string;
}
