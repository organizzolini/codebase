import { TAG_FIELD_PREFIX } from "../../../filtering/modules/query-building/event-filter-fields.constants";

import type { EventGroupLevelEntity } from "../../event-group-level.entities";

// 🔏 Private Functions

/**
 * One level without the tags a menu leaves out, or nothing when it names only such tags.
 */
export function keepLevel(
  level: EventGroupLevelEntity | null | undefined,
  blocked: ReadonlySet<string>,
): EventGroupLevelEntity | undefined {
  if (
    level === null ||
    level === undefined ||
    blocked.has(readRoot(level)) ||
    blocked.has(level.parent ?? "")
  ) {
    return undefined;
  }

  if (level.tags === null || level.tags === undefined) {
    return level;
  }

  const tags: string[] = [];

  for (const tag of level.tags) {
    if (!blocked.has(tag)) {
      tags.push(tag);
    }
  }

  return tags.length === 0
    ? undefined
    : {
        ...(level.depth === undefined ? {} : { depth: level.depth }),
        field: level.field,
        ...(level.parent === undefined ? {} : { parent: level.parent }),
        tags,
      };
}

// 🌎 Public Functions

/**
 * The levels without those that name a tag a menu leaves out: a level left with none of its tags is dropped.
 */
export function sanitizeLevels(
  levels: null | readonly EventGroupLevelEntity[] | undefined,
  blocked: ReadonlySet<string>,
): EventGroupLevelEntity[] | null | undefined {
  if (levels === null || levels === undefined) {
    return levels;
  }

  const kept: EventGroupLevelEntity[] = [];

  for (const level of levels) {
    const next = keepLevel(level, blocked);

    if (next !== undefined) {
      kept.push(next);
    }
  }

  return kept;
}

/**
 * The tag a level names that is a root: the one its field holds, or none for a calendar field.
 */
function readRoot(level: EventGroupLevelEntity): string {
  return level.field.startsWith(TAG_FIELD_PREFIX)
    ? level.field.slice(TAG_FIELD_PREFIX.length)
    : "";
}
