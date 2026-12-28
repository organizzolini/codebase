import type {
  AttributeRowModel,
  AttributeView,
} from "../../../../attribute-menu.types";

// 🏷️ Types

/** The blocker of rows. */
export interface UseBlockedRowResult {
  toBlockedRow: (
    row: AttributeRowModel,
    view: AttributeView,
  ) => AttributeRowModel;
}
