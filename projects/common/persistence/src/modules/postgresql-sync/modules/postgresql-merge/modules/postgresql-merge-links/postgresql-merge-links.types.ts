// 🏷️ Types

import type {
  PostgresMergeLink,
  PostgresMergeTable,
} from "../../postgresql-merge.types";

/** A foreign key, by its first column when it has several. */
export interface PostgresMergeForeignKey {
  /** Whether a check constraint of the child reads the key's first column. */
  readonly checked: boolean;

  readonly child: string;
  readonly child_column: string;

  /** The constraint's name. */
  readonly name: string;

  readonly nullable: boolean;
  readonly parent: string;
  readonly parent_column: string;

  /** How many columns the key has. */
  readonly width: number;
}

/** The translatable foreign keys, cycle members, and id maps. */
export interface PostgresMergeLinkContext {
  /** Keys between selected tables that a path of keys leads back to. */
  readonly cyclic: ReadonlySet<PostgresMergeForeignKey>;

  readonly keys: readonly PostgresMergeForeignKey[];
  readonly maps: ReadonlyMap<string, string>;
}

/** What `linkTables` links: the foreign keys, and the tables they join. */
export interface PostgresMergeLinkInput {
  readonly keys: readonly PostgresMergeForeignKey[];

  /** Parents outside the selection, which are only read. */
  readonly parents: readonly PostgresMergeTable[];

  readonly tables: readonly PostgresMergeTable[];
}

/** A read-only parent, with its referencing child and link. */
export interface PostgresMergeParent {
  readonly child: PostgresMergeTable;
  readonly link: PostgresMergeLink;
  readonly parent: PostgresMergeTable;
}

/** A parent and child table that a foreign key joins. */
export interface PostgresMergeParentChild {
  readonly child: string;
  readonly parent: string;
}
