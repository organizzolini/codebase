import { PERIODS_BY_SLUG } from "../query-bar/hooks/use-group-query/event-groups.constants";

import { matchTimeEntry } from "./components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities";

import type { CalendarEventRecord } from "../calendar-frame/events-api.types";
import type {
  AttributeIndex,
  AttributeIndexNode,
  EventGroupField,
} from "../query-bar/hooks/use-group-query/event-groups.types";

// 🌎 Public Functions

/** Indexes the event group fields: each attribute field, over its values, in rank order. */
export function createAttributeIndex(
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

/** Computes an event's group keys at a single normalized grouping level. */
export function readGroupKeys(
  event: CalendarEventRecord,
  level: string,
  attributes: AttributeIndex,
): string[] {
  return !attributes.nodes.has(level) && PERIODS_BY_SLUG.has(level)
    ? matchTimeEntry(event, level)
    : readSingleAttributeKey(event, level, attributes);
}

// 🔏 Private Functions

/** Every attribute key an event carries, and the field of each value. */
function closeEventAttributes(
  event: CalendarEventRecord,
  attributes: AttributeIndex,
): Set<string> {
  const closed = new Set<string>();

  for (const attribute of event.attributes) {
    closed.add(attribute.id);

    const field = attributes.fieldByValue.get(attribute.id);

    if (field !== undefined) {
      closed.add(field);
    }
  }

  return closed;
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

/** The values of a field that an event carries, in rank order. */
function readChildrenKeys(
  event: CalendarEventRecord,
  parentKey: string,
  attributes: AttributeIndex,
): string[] {
  const node = attributes.nodes.get(parentKey);

  if (node === undefined || node.children.length === 0) {
    return [];
  }

  const eventAttributes = closeEventAttributes(event, attributes);
  const matched: string[] = [];

  for (const child of node.children) {
    if (eventAttributes.has(child)) {
      matched.push(child);
    }
  }

  return matched;
}

/** Resolves a single attribute entry: a field's values, else the value itself. */
function readSingleAttributeKey(
  event: CalendarEventRecord,
  entry: string,
  attributes: AttributeIndex,
): string[] {
  const node = attributes.nodes.get(entry);

  if (node !== undefined && node.children.length > 0) {
    return readChildrenKeys(event, entry, attributes);
  }

  return closeEventAttributes(event, attributes).has(entry) ? [entry] : [];
}
