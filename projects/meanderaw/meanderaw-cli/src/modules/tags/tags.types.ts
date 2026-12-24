import type { MeanderRecord, Tag } from "@codebase/meanderaw-db";

// 🏷️ Types

/** A row of `tag_edges`, whose raw `bigint` ids read as strings. */
export interface TagEdgeRow {
  sourceNode: number | string;
  targetNode: number | string;
}

/** The columns of a tag that its definition sets. */
export type TagFields = Required<
  Pick<
    Tag,
    | "documentationUrl"
    | "formula"
    | "isDefaultGroup"
    | "isFilterable"
    | "isGroupable"
    | "isRequired"
    | "isSelectable"
    | "isSortable"
    | "key"
    | "name"
    | "note"
    | "slug"
    | "value"
  >
>;

/** What a meander's links are read from. */
export type TaggableMeander = Pick<
  MeanderRecord,
  "characteristics" | "columns" | "rows"
>;

/** Each stored tag's id by its slug. */
export type TagIds = Map<string, number>;
