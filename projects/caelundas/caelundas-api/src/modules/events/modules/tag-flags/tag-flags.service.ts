import { Injectable } from "@nestjs/common";
import { InjectEntityManager } from "@nestjs/typeorm";
import { EntityManager } from "typeorm";

import { hasBranchRule, splitByBranch } from "./tag-branches.utilities";
import { BLOCKED_TAGS_SQL, TAG_BRANCHES_SQL } from "./tag-flags.constants";
import {
  keepLevel,
  sanitizeFilter,
  sanitizeLevels,
} from "./tag-flags.utilities";

import type { BlockedTags, TagBranches, TagInputs } from "./tag-flags.types";

/**
 * Cleans the tags a query names. It drops, silently, those the menus leave out: a filter value, a group level or a color level whose tag has a false flag is ignored, never an error. It also splits an any-of tag rule by branch, so the branches of one field all hold.
 */
@Injectable()
export class TagFlagsService {
  // 🏗 Dependency Injection

  constructor(@InjectEntityManager() private readonly manager: EntityManager) {}

  // 🔏 Private Methods

  /**
   * The ids of the tags a false flag keeps out of filters and of groupings.
   */
  private async findBlocked(): Promise<BlockedTags> {
    const rows =
      await this.manager.query<
        { id: string; is_filterable: boolean; is_groupable: boolean }[]
      >(BLOCKED_TAGS_SQL);
    const filter = new Set<string>();
    const group = new Set<string>();

    for (const row of rows) {
      if (!row.is_filterable) {
        filter.add(row.id);
      }

      if (!row.is_groupable) {
        group.add(row.id);
      }
    }

    return { filter, group };
  }

  /**
   * Each tag's branch under each root, read from the tag graph.
   */
  private async findBranches(): Promise<TagBranches> {
    const rows =
      await this.manager.query<
        { branch_id: string; root_id: string; tag_id: string }[]
      >(TAG_BRANCHES_SQL);
    const branches = new Map<string, Map<string, string>>();

    for (const row of rows) {
      const branchOf = branches.get(row.root_id) ?? new Map<string, string>();

      branchOf.set(row.tag_id, row.branch_id);
      branches.set(row.root_id, branchOf);
    }

    return branches;
  }

  // 🌎 Public Methods

  /**
   * The same inputs without the tags a flag keeps out; reads the flags only when there is a filter or a grouping to clean.
   */
  public async sanitize(inputs: Readonly<TagInputs>): Promise<TagInputs> {
    const { colorBy, filter, levels } = inputs;
    const present = [colorBy, filter, levels].some(
      (input) => input !== null && input !== undefined,
    );

    if (!present) {
      return inputs;
    }

    const blocked = await this.findBlocked();

    const kept = sanitizeFilter(filter, blocked.filter);

    return {
      colorBy: keepLevel(colorBy, blocked.group) ?? null,
      filter:
        kept !== null && kept !== undefined && hasBranchRule(kept)
          ? splitByBranch(kept, await this.findBranches())
          : kept,
      levels: sanitizeLevels(levels, blocked.group),
    };
  }
}
