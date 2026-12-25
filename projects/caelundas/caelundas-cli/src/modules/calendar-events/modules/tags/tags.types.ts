// 🏷️ Types
import type { StoredCalendarEvent } from "../../calendar-events.types";

/** The orbital group an asteroid sits in beneath `body_asteroid`. */
export type AsteroidSubgroup = "Centaur" | "Main Belt" | "Trans-Neptunian";

/** The kind of body a body is. */
export type BodyType = "Asteroid" | "Luminary" | "Planet" | "Point";

/** What classifying an event reads: raw tags, start and end. */
export type ClassifiableEvent = Pick<
  StoredCalendarEvent,
  "end" | "start" | "tags"
>;

/** An event to write, with the tag paths it is classified under. */
export interface ClassifiedCalendarEvent {
  event: StoredCalendarEvent;
  paths: readonly TagPath[];
}

/** Stored tags by id, parent and slug. */
export interface KnownTags {
  fields: Map<string, TagFields>;
  ids: Map<string, string>;
  slugs: Map<string, string>;
}

/** The group a point sits in beneath `body_point`. */
export type PointSubgroup =
  | "Deep Sky"
  | "Earth Apsis"
  | "Lunar"
  | "Planetary Apsis"
  | "Planetary Focus"
  | "Planetary Node";

/** A tag as the taxonomy declares it. */
export interface TagDefinition {
  icon: string;
  name: string;
  note: string;
  /** Its section in its field's list, or a field's menu heading. */
  section?: string;
}

/** One row of `attribute_edges`: a parent and its child. */
export interface TagEdgeRow {
  sourceNode: string;
  targetNode: string;
}

/** An element of the signs. */
export type TagElement = "Air" | "Earth" | "Fire" | "Water";

/** A field, under its menu heading, with its values. */
export interface TagFieldDefinition extends TagDefinition {
  section: string;
  values: readonly TagDefinition[];
}

/** What a stored tag holds that a rerun may update. */
export type TagFields = TagMenuFlags &
  TagMetadata & { rank: number; section: null | string };

/**
 * Raw tag strings and the paths each stands for.
 */
export type TagMap = Readonly<Record<string, readonly TagPath[]>>;

/** A menu that may leave a tag out (Filter, Group, Select, Sort), or the default grouping. */
export type TagMenuFlag =
  | "isDefaultGroup"
  | "isFilterable"
  | "isGroupable"
  | "isSelectable"
  | "isSortable";

/** Whether each menu offers a tag, and whether the default grouping holds it. */
export type TagMenuFlags = Readonly<Record<TagMenuFlag, boolean>>;

/** A node's icon and note, each possibly missing. */
export interface TagMetadata {
  icon: null | string;
  note: null | string;
}

/** A field, or a field and one of its values, e.g. `["Body", "Mars"]`. */
export type TagPath = readonly [field: string, value?: string];
