// 🏷️ Types
import type { DetectedCalendarEvent } from "../../calendar-events.types";

/** The orbital group an asteroid sits in beneath Body / Asteroid. */
export type AsteroidSubgroup = "Centaur" | "Main Belt" | "Trans-Neptunian";

/** What classifying an event reads: raw tags, start and end. */
export type ClassifiableEvent = Pick<
  DetectedCalendarEvent,
  "end" | "start" | "tags"
>;

/** An event to write, with the tag paths it is classified under. */
export interface ClassifiedCalendarEvent {
  event: DetectedCalendarEvent;
  paths: readonly TagPath[];
}

/** Stored tags by id, parent and slug, and their edges. */
export interface KnownTags {
  edges: Set<string>;
  fields: Map<string, TagFields>;
  ids: Map<string, string>;
  slugs: Map<string, string>;
}

/** The group a point sits in beneath Body / Point. */
export type PointSubgroup =
  | "Deep Sky"
  | "Lunar"
  | "Planetary Apsis"
  | "Planetary Focus"
  | "Planetary Node"
  | "Solar Apsis";

/** One row of `tag_edges`: a parent and its child. */
export interface TagEdgeRow {
  sourceNode: string;
  targetNode: string;
}

/** An element of the signs. */
export type TagElement = "Air" | "Earth" | "Fire" | "Water";

/** What a stored tag holds that a rerun may update. */
export type TagFields = TagMenuFlags & TagMetadata & { rank: number };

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

/** Node's names from the root down, e.g. `["Type", "Aspect"]`. */
export type TagPath = readonly [string, ...string[]];
