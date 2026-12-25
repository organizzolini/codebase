import { PERIODS_BY_SLUG } from "../query-bar/hooks/use-group-query/event-groups.constants";

import {
  matchTimeEntry,
  ownerOfTimeKey,
} from "./components/layout-calendar/hooks/use-layout-calendar-groups/event-group-time.utilities";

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
  level: readonly string[],
  attributes: AttributeIndex,
): string[] {
  const [first] = level;

  if (first === undefined) {
    return [];
  }

  if (level.length > 1) {
    return readNamedEntries(event, level, attributes);
  }

  if (attributes.nodes.has(first)) {
    return readSingleAttributeKey(event, first, attributes);
  }

  const owner =
    PERIODS_BY_SLUG.get(first) === undefined ? ownerOfTimeKey(first) : first;

  return owner === undefined
    ? readSingleAttributeKey(event, first, attributes)
    : matchTimeEntry(event, owner, first);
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

/** Resolves explicit attribute and time picks for one event without expanding a field. */
function readNamedEntries(
  event: CalendarEventRecord,
  entries: readonly string[],
  attributes: AttributeIndex,
): string[] {
  const eventAttributes = closeEventAttributes(event, attributes);
  const attributeKeys = new Set<string>();
  const timeKeys = new Set<string>();

  for (const entry of entries) {
    if (attributes.nodes.has(entry)) {
      if (eventAttributes.has(entry)) {
        attributeKeys.add(entry);
      }

      continue;
    }

    const owner =
      PERIODS_BY_SLUG.get(entry) === undefined ? ownerOfTimeKey(entry) : entry;

    if (owner !== undefined) {
      for (const matched of matchTimeEntry(event, owner, entry)) {
        timeKeys.add(matched);
      }
    } else if (eventAttributes.has(entry)) {
      attributeKeys.add(entry);
    }
  }

  return [...sortAttributeKeys([...attributeKeys], attributes), ...timeKeys];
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

/** Orders matched attribute keys by their rank in `attributes`, without callback frames. */
function sortAttributeKeys(
  keys: readonly string[],
  attributes: AttributeIndex,
): string[] {
  const sorted: string[] = [];
  const ranks: string[] = [];

  for (const key of keys) {
    const rank = attributes.nodes.get(key)?.rank ?? key;
    let position = sorted.length;

    while (position > 0 && String(ranks[position - 1]) > rank) {
      position -= 1;
    }

    sorted.splice(position, 0, key);
    ranks.splice(position, 0, rank);
  }

  return sorted;
}
