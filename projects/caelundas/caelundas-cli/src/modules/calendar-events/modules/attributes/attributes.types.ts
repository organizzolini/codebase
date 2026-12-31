// 🏷️ Types
import type { StoredCalendarEvent } from "../../calendar-events.types";

/** The orbital group an asteroid sits in beneath `body_asteroid`. */
export type AsteroidSubgroup = "Centaur" | "Main Belt" | "Trans-Neptunian";

/** An attribute as the taxonomy declares it. */
export interface AttributeDefinition {
  icon: string;
  name: string;
  note: string;
  /** Its section in its field's list. */
  section?: string;
}

/** One row of `attribute_edges`: a parent and its child. */
export interface AttributeEdgeRow {
  sourceNode: string;
  targetNode: string;
}

/** An element of the signs. */
export type AttributeElement = "Air" | "Earth" | "Fire" | "Water";

/** A field, under its root, with its values. */
export interface AttributeFieldDefinition extends AttributeDefinition {
  root: string;
  values: readonly AttributeDefinition[];
}

/** What a stored attribute holds that a rerun may update. */
export type AttributeFields = AttributeMenuFlags &
  AttributeMetadata & { rank: number; section: null | string };

/**
 * Raw tag strings and the paths each stands for.
 */
export type AttributeMap = Readonly<Record<string, readonly AttributePath[]>>;

/** A menu that may leave an attribute out (Filter, Group, Select, Sort), or the default grouping. */
export type AttributeMenuFlag =
  | "isDefaultGroup"
  | "isFilterable"
  | "isGroupable"
  | "isSelectable"
  | "isSortable";

/** Whether each menu offers an attribute, and whether the default grouping holds it. */
export type AttributeMenuFlags = Readonly<Record<AttributeMenuFlag, boolean>>;

/** A node's icon and note, each possibly missing. */
export interface AttributeMetadata {
  icon: null | string;
  note: null | string;
}

/** One node of a path as it is stored. */
export interface AttributeNode {
  fields: AttributeFields;
  key: string;
  name: string;
}

/** A field, or a field and one of its values, e.g. `["Body", "Mars"]`. */
export type AttributePath = readonly [field: string, value?: string];

/** The kind of body a body is. */
export type BodyType = "Asteroid" | "Luminary" | "Planet" | "Point";

/** What classifying an event reads: raw tags, start and end. */
export type ClassifiableEvent = Pick<
  StoredCalendarEvent,
  "end" | "start" | "tags"
>;

/** An event to write, with the attribute paths it is classified under. */
export interface ClassifiedCalendarEvent {
  event: StoredCalendarEvent;
  paths: readonly AttributePath[];
}

/** Stored attributes by id, parent and slug. */
export interface KnownAttributes {
  fields: Map<string, AttributeFields>;
  ids: Map<string, string>;
  slugs: Map<string, string>;
}

/** The group a point sits in beneath `body_point`. */
export type PointSubgroup =
  | "Deep Sky"
  | "Earth Apsis"
  | "Lunar Point"
  | "Planetary Apsis"
  | "Planetary Focus"
  | "Planetary Node";
