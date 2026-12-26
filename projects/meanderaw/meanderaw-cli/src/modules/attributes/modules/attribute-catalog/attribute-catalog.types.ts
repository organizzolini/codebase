import type { Attribute, MeanderRecord } from "@codebase/meanderaw-db";

// 🏷️ Types

/** The columns of an attribute that its definition sets. */
export type AttributeFields = Required<
  Pick<
    Attribute,
    | "defaultValue"
    | "isFilterable"
    | "isFilterRequired"
    | "isGroupable"
    | "isGroupDefault"
    | "isSelectable"
    | "isSelectedDefault"
    | "isSortable"
    | "isSortedDefault"
    | "link"
    | "name"
    | "note"
    | "parentId"
    | "rank"
    | "section"
    | "slug"
    | "value"
    | "valueType"
  >
>;

/** Each stored attribute's id by its slug. */
export type AttributeIds = Map<string, string>;

/** What a meander's links are read from. */
export type LinkedMeander = Pick<
  MeanderRecord,
  "attributes" | "columns" | "rows"
>;
