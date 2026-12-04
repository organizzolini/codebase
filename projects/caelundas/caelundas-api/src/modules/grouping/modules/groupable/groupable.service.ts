import { Injectable } from "@nestjs/common";

import { TagsService } from "../../../tags/tags.service";

import { keepLevel, sanitizeLevels } from "./groupable.utilities";

import type { Facet, FacetRow, TagIndex } from "../../../tags/tags.types";
import type { EventGroupLevelEntity } from "../../event-group-level.entities";

/**
 * Reads the isGroupable and isDefaultGroup flags: it drops, silently, the tags the Group menu leaves out, and offers the rest as group facets.
 */
@Injectable()
export class GroupableService {
  // 🏗 Dependency Injection

  constructor(private readonly tagsService: TagsService) {}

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
   * The levels and the color level without the tags a flag keeps out.
   */
  public sanitize(
    index: TagIndex,
    levels: null | readonly EventGroupLevelEntity[] | undefined,
    colorBy?: EventGroupLevelEntity | null,
  ): {
    colorBy: EventGroupLevelEntity | null;
    levels: EventGroupLevelEntity[] | null | undefined;
  } {
    if (
      (levels === null || levels === undefined) &&
      (colorBy === null || colorBy === undefined)
    ) {
      return { colorBy: null, levels };
    }

    const blocked = this.tagsService.findBlocked(index, "group");

    return {
      colorBy: keepLevel(colorBy, blocked) ?? null,
      levels: sanitizeLevels(levels, blocked),
    };
  }
}
