import { Injectable } from "@nestjs/common";
import { InjectEntityManager } from "@nestjs/typeorm";
import { EntityManager } from "typeorm";

import {
  BLOCKED_FILTER_TAGS_SQL,
  TAG_BRANCHES_SQL,
} from "./filterable.constants";
import { sanitizeFilter } from "./filterable.utilities";
import { hasBranchRule, splitByBranch } from "./tag-branches.utilities";

import type { EventFilterGroupEntity } from "../rules/event-filter.entities";
import type { TagBranches } from "./filterable.types";

/**
 * Reads the isFilterable flag: it drops, silently, the tags the Filter menu leaves out. It also splits an any-of tag rule by branch, so the branches of one field all hold.
 */
@Injectable()
export class FilterableService {
  // 🏗 Dependency Injection

  constructor(@InjectEntityManager() private readonly manager: EntityManager) {}

  // 🔏 Private Methods

  /**
   * The ids of the tags a false flag keeps out of filters.
   */
  private async findBlocked(): Promise<Set<string>> {
    const rows = await this.manager.query<{ id: string }[]>(
      BLOCKED_FILTER_TAGS_SQL,
    );

    return new Set(rows.map((row) => row.id));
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
   * The same filter without the tags a flag keeps out, its any-of rules split by branch; reads the flags only when there is a filter to clean.
   */
  public async sanitize(
    filter: EventFilterGroupEntity | null | undefined,
  ): Promise<EventFilterGroupEntity | null | undefined> {
    if (filter === null || filter === undefined) {
      return filter;
    }

    const kept = sanitizeFilter(filter, await this.findBlocked());

    return kept !== null && kept !== undefined && hasBranchRule(kept)
      ? splitByBranch(kept, await this.findBranches())
      : kept;
  }
}
