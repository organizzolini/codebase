import type {
  AttributeIndex,
  AttributeIndexNode,
  EventGroupField,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { UseAttributeIndexResult } from "./use-attribute-index.types";

// 🧩 Hook

/**
 * Indexes the attribute fields an event is grouped by.
 */
export function useAttributeIndex(): UseAttributeIndexResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { createAttributeIndex };
}

// 🔏 Private Functions

/** Indexes the event group fields: each attribute field, over its values, in rank order. */
function createAttributeIndex(
  fields: readonly EventGroupField[],
): AttributeIndex {
  const state = {
    fieldByValue: new Map<string, string>(),
    nodes: new Map<string, AttributeIndexNode>(),
  };

  for (const field of fields) {
    if (!field.isDerived) {
      indexFieldAttributes(field, state);
    }
  }

  return state;
}

/** Records one attribute field and its values, which arrive in rank order. */
function indexFieldAttributes(
  field: EventGroupField,
  state: {
    fieldByValue: Map<string, string>;
    nodes: Map<string, AttributeIndexNode>;
  },
): void {
  const fieldKey = field.id;
  const children: string[] = [];

  for (const value of [{ id: fieldKey, name: field.label }, ...field.values]) {
    if (value.id !== fieldKey) {
      children.push(value.id);
      state.fieldByValue.set(value.id, fieldKey);
    }

    state.nodes.set(value.id, {
      children: value.id === fieldKey ? children : [],
      key: value.id,
      label: value.name,
      rank: String(state.nodes.size).padStart(6, "0"),
    });
  }
}
