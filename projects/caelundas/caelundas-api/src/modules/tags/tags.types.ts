// 🏷️ Types

/** What a tag's menu flags gate. */
export type FacetOperation = "group" | "select" | "sort";

/** One place a tag sits: a row of the facets a tag index and a count make. */
export interface FacetRow {
  count: number;
  depth: number;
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
  /** Every name from beneath the root down. */
  namesBelowRoot: readonly string[];
  note: null | string;
  parentId: null | string;
  parentNames: readonly string[];
  pathBelowRoot: string;
  rank: number;
  rootId: string;
  slug: string;
  tagRank: string;
}

/** The tag graph read once: every tag, each path to it, and who is above it. */
export interface TagIndex {
  /** Each tag's proper ancestors. */
  ancestors: ReadonlyMap<string, ReadonlySet<string>>;
  /** Each tag's children. */
  children: ReadonlyMap<string, readonly string[]>;
  /** Each tag's id by its key. */
  idByKey: ReadonlyMap<string, string>;
  /** Each tag's key by its id. */
  keyById: ReadonlyMap<string, string>;
  nodes: ReadonlyMap<string, TagNode>;
  /** Every path to each tag. */
  paths: ReadonlyMap<string, readonly TagPath[]>;
  /** Each tag's shortest path, then the first by rank. */
  primary: ReadonlyMap<string, TagPath>;
  roots: readonly string[];
}

/** One tag as the graph holds it. */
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
  slug: string;
}

/** One path from a root down to a tag. */
export interface TagPath {
  depth: number;
  /** Each tag id from the root down to this tag. */
  ids: readonly string[];
  name: string;
  /** Every name from the root down. */
  names: readonly string[];
  parentId: null | string;
  /** Every slug from the root down, joined by `_`. */
  path: string;
  /** Each level's rank, zero-padded, then its slug, joined by `_`. */
  rankPath: string;
  rootId: string;
  rootKey: string;
  tagId: string;
  tagKey: string;
}
