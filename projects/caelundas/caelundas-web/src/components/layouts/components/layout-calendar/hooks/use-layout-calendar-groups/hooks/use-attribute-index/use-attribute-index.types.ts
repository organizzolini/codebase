import type {
  AttributeIndex,
  EventGroupField,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

// 🏷️ Types

/**
 * What attributeIndex gives.
 */
export interface UseAttributeIndexResult {
  /**
   * Indexes each attribute field over its values, in rank order.
   */
  createAttributeIndex: (fields: readonly EventGroupField[]) => AttributeIndex;
}
