// 🏷️ Types

/** Every attribute read once: each field and its values. */
export interface AttributeIndex {
  /** Each field's values, in rank order. */
  children: ReadonlyMap<string, readonly string[]>;
  /** The roots, which head the fields and are indexed as neither. */
  headings: readonly AttributeNode[];
  /** Each attribute's id by its key. */
  idByKey: ReadonlyMap<string, string>;
  /** Each attribute's key by its id. */
  keyById: ReadonlyMap<string, string>;
  nodes: ReadonlyMap<string, AttributeNode>;
  /** The path to each attribute. */
  paths: ReadonlyMap<string, AttributePath>;
  roots: readonly string[];
}

/** One attribute as the index holds it. */
export interface AttributeNode {
  /** The key of a field's root; null for a root or a value. */
  heading: null | string;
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

/** The way to an attribute: itself, or its field and then it. */
export interface AttributePath {
  attributeKey: string;
  name: string;
  /** The field's name, then a value's own. */
  names: readonly string[];
  /** A value's field; null for a field. */
  parentId: null | string;
  /** The slugs, joined by `_`. */
  path: string;
  /** Each level's rank, zero-padded, then its slug, joined by `_`. */
  rankPath: string;
}

/** What an attribute's menu flags gate. */
export type FacetOperation = "group" | "select" | "sort";
