import { BadRequestException, Injectable } from "@nestjs/common";

import { TAG_FIELD_PREFIX } from "../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { TagsService } from "../../../tags/tags.service";
import {
  ALL_TAGS_FIELD,
  CALENDAR_GROUP_IDS,
  DURING_FIELD_PREFIX,
  END_FIELD_PREFIX,
  LEGACY_DURING_FIELD_PREFIX,
  LEGACY_END_FIELD_PREFIX,
} from "../../grouping.constants";

import type { TagIndex } from "../../../tags/tags.types";
import type { EventGroupLevelEntity } from "../../event-group-level.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the isGroupable flag: rejects inputs naming a tag the Group menu leaves out.
 */
@Injectable()
export class GroupableService {
  // 🏗 Dependency Injection

  constructor(private readonly tagsService: TagsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Rejects any picked tag id kept out by isGroupable.
   */
  private assertTagsAllowed(
    tags: readonly string[],
    blocked: ReadonlySet<string>,
    keyById?: ReadonlyMap<string, string>,
  ): void {
    for (const tag of tags) {
      if (blocked.has(tag)) {
        this.rejectBlocked(tag, keyById);
      }
    }
  }

  /**
   * Whether a tag pick names a time period or time key rather than a stored tag.
   */
  private isTimeEntry(value: string): boolean {
    const normalized = value.startsWith(LEGACY_END_FIELD_PREFIX)
      ? `${END_FIELD_PREFIX}${value.slice(LEGACY_END_FIELD_PREFIX.length)}`
      : value.startsWith(LEGACY_DURING_FIELD_PREFIX)
        ? `${DURING_FIELD_PREFIX}${value.slice(LEGACY_DURING_FIELD_PREFIX.length)}`
        : value;

    return CALENDAR_GROUP_IDS.some(
      (id) => normalized === id || value.startsWith(`${id}_`),
    );
  }

  /**
   * The tag a level names that is a root: the one its field holds, or none for a calendar field.
   */
  private readRoot(level: GraphQLData<EventGroupLevelEntity>): string {
    return level.field.startsWith(TAG_FIELD_PREFIX)
      ? level.field.slice(TAG_FIELD_PREFIX.length)
      : "";
  }

  /**
   * Rejects a tag id kept out by isGroupable, naming its key in the message.
   */
  private rejectBlocked(
    id: string,
    keyById?: ReadonlyMap<string, string>,
  ): never {
    const key = keyById?.get(id) ?? id;

    throw new BadRequestException(
      `The tag ${key} cannot be grouped by: its isGroupable flag is off.`,
    );
  }

  /**
   * Maps the tag keys a level names to their ids; an unknown key becomes empty.
   */
  private resolveLevel(
    level: GraphQLData<EventGroupLevelEntity>,
    index: TagIndex,
  ): GraphQLData<EventGroupLevelEntity> {
    const field =
      level.field.startsWith(TAG_FIELD_PREFIX) && level.field !== ALL_TAGS_FIELD
        ? `${TAG_FIELD_PREFIX}${index.idByKey.get(level.field.slice(TAG_FIELD_PREFIX.length)) ?? ""}`
        : level.field;
    const parent =
      level.parent === null || level.parent === undefined
        ? level.parent
        : (index.idByKey.get(level.parent) ?? "");
    let tags: null | string[] | undefined;

    if (level.tags === null || level.tags === undefined) {
      tags = level.tags;
    } else {
      tags = [];

      for (const tag of level.tags) {
        tags.push(this.isTimeEntry(tag) ? tag : (index.idByKey.get(tag) ?? ""));
      }
    }

    return {
      ...(level.depth === undefined ? {} : { depth: level.depth }),
      field,
      ...(parent === undefined ? {} : { parent }),
      ...(tags === undefined ? {} : { tags }),
    };
  }

  // 🌎 Public Methods

  /**
   * Checks one level against isGroupable, rejecting blocked roots, parents, or picks.
   */
  public keepLevel(
    level: GraphQLData<EventGroupLevelEntity> | null | undefined,
    blocked: ReadonlySet<string>,
    keyById?: ReadonlyMap<string, string>,
  ): GraphQLData<EventGroupLevelEntity> | undefined {
    if (level === null || level === undefined) {
      return undefined;
    }

    if (level.parent && blocked.has(level.parent)) {
      this.rejectBlocked(level.parent, keyById);
    }

    if (level.tags && level.tags.length > 0) {
      this.assertTagsAllowed(level.tags, blocked, keyById);

      return level;
    }

    const root = this.readRoot(level);

    if (blocked.has(root)) {
      this.rejectBlocked(root, keyById);
    }

    return level;
  }

  /**
   * Resolves tag keys to ids and rejects levels or colorBy kept out by isGroupable.
   */
  public sanitize(
    index: TagIndex,
    levels: null | readonly GraphQLData<EventGroupLevelEntity>[] | undefined,
    colorBy?: GraphQLData<EventGroupLevelEntity> | null,
  ): {
    colorBy: GraphQLData<EventGroupLevelEntity> | null;
    levels: GraphQLData<EventGroupLevelEntity>[] | null | undefined;
  } {
    if (
      (levels === null || levels === undefined) &&
      (colorBy === null || colorBy === undefined)
    ) {
      return { colorBy: null, levels };
    }

    const blocked = this.tagsService.findBlocked(index, "group");
    const resolvedColor =
      colorBy === null || colorBy === undefined
        ? colorBy
        : this.resolveLevel(colorBy, index);
    let resolvedLevels: GraphQLData<EventGroupLevelEntity>[] | null | undefined;

    if (levels === null || levels === undefined) {
      resolvedLevels = levels;
    } else {
      resolvedLevels = [];

      for (const level of levels) {
        resolvedLevels.push(this.resolveLevel(level, index));
      }
    }

    return {
      colorBy: this.keepLevel(resolvedColor, blocked, index.keyById) ?? null,
      levels: this.sanitizeLevels(resolvedLevels, blocked, index.keyById),
    };
  }

  /**
   * Checks each level against isGroupable, rejecting any that name a blocked tag.
   */
  public sanitizeLevels(
    levels: null | readonly GraphQLData<EventGroupLevelEntity>[] | undefined,
    blocked: ReadonlySet<string>,
    keyById?: ReadonlyMap<string, string>,
  ): GraphQLData<EventGroupLevelEntity>[] | null | undefined {
    if (levels === null || levels === undefined) {
      return levels;
    }

    const kept: GraphQLData<EventGroupLevelEntity>[] = [];

    for (const level of levels) {
      const next = this.keepLevel(level, blocked, keyById);

      if (next !== undefined) {
        kept.push(next);
      }
    }

    return kept;
  }
}
