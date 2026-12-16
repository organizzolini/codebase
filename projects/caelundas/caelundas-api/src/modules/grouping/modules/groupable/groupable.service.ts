import { Injectable } from "@nestjs/common";

import { TAG_FIELD_PREFIX } from "../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { TagsService } from "../../../tags/tags.service";

import type { Facet, FacetRow, TagIndex } from "../../../tags/tags.types";
import type { EventGroupLevelEntity } from "../../event-group-level.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the isGroupable and isDefaultGroup flags: it drops, silently, the tags the Group menu leaves out, and offers the rest as group facets.
 */
@Injectable()
export class GroupableService {
  // 🏗 Dependency Injection

  constructor(private readonly tagsService: TagsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The tag a level names that is a root: the one its field holds, or none for a calendar field.
   */
  private readRoot(level: GraphQLData<EventGroupLevelEntity>): string {
    return level.field.startsWith(TAG_FIELD_PREFIX)
      ? level.field.slice(TAG_FIELD_PREFIX.length)
      : "";
  }

  // 🌎 Public Methods

  /**
   * The facets an event is grouped by when no level is picked.
   */
  public defaultFacets(rows: readonly FacetRow[]): Facet[] {
    return this.tagsService.offer(
      rows.filter((row) => row.isDefaultGroup),
      "group",
    );
  }

  /**
   * The group facets: the tag roots the flag offers, with the tags beneath them.
   */
  public facets(rows: readonly FacetRow[]): Facet[] {
    return this.tagsService.offer(rows, "group");
  }

  /**
   * One level without the tags a menu leaves out, or nothing when it names only such tags.
   */
  public keepLevel(
    level: GraphQLData<EventGroupLevelEntity> | null | undefined,
    blocked: ReadonlySet<string>,
  ): GraphQLData<EventGroupLevelEntity> | undefined {
    if (
      level === null ||
      level === undefined ||
      ((level.tags === null || level.tags === undefined) &&
        blocked.has(this.readRoot(level))) ||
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

  /**
   * The levels and the color level without the tags a flag keeps out.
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

    return {
      colorBy: this.keepLevel(colorBy, blocked) ?? null,
      levels: this.sanitizeLevels(levels, blocked),
    };
  }

  /**
   * The levels without those that name a tag a menu leaves out: a level left with none of its tags is dropped.
   */
  public sanitizeLevels(
    levels: null | readonly GraphQLData<EventGroupLevelEntity>[] | undefined,
    blocked: ReadonlySet<string>,
  ): GraphQLData<EventGroupLevelEntity>[] | null | undefined {
    if (levels === null || levels === undefined) {
      return levels;
    }

    const kept: GraphQLData<EventGroupLevelEntity>[] = [];

    for (const level of levels) {
      const next = this.keepLevel(level, blocked);

      if (next !== undefined) {
        kept.push(next);
      }
    }

    return kept;
  }
}
