import { Injectable } from "@nestjs/common";
import { InjectEntityManager } from "@nestjs/typeorm";
import { EntityManager } from "typeorm";

import { BLOCKED_GROUP_TAGS_SQL } from "./groupable.constants";
import { keepLevel, sanitizeLevels } from "./groupable.utilities";

import type { EventGroupLevelEntity } from "../../event-group-level.entities";

/**
 * Reads the isGroupable and isDefaultGroup flags: it drops, silently, the tags the Group menu leaves out.
 */
@Injectable()
export class GroupableService {
  // 🏗 Dependency Injection

  constructor(@InjectEntityManager() private readonly manager: EntityManager) {}

  // 🔏 Private Methods

  /**
   * The ids of the tags a false flag keeps out of groupings.
   */
  private async findBlocked(): Promise<Set<string>> {
    const rows = await this.manager.query<{ id: string }[]>(
      BLOCKED_GROUP_TAGS_SQL,
    );

    return new Set(rows.map((row) => row.id));
  }

  // 🌎 Public Methods

  /**
   * The levels and the color level without the tags a flag keeps out; reads the flags only when there is a grouping to clean.
   */
  public async sanitize(
    levels: null | readonly EventGroupLevelEntity[] | undefined,
    colorBy?: EventGroupLevelEntity | null,
  ): Promise<{
    colorBy: EventGroupLevelEntity | null;
    levels: EventGroupLevelEntity[] | null | undefined;
  }> {
    if (
      (levels === null || levels === undefined) &&
      (colorBy === null || colorBy === undefined)
    ) {
      return { colorBy: null, levels };
    }

    const blocked = await this.findBlocked();

    return {
      colorBy: keepLevel(colorBy, blocked) ?? null,
      levels: sanitizeLevels(levels, blocked),
    };
  }
}
