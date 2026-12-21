import { Injectable } from "@nestjs/common";

import { GROUPS } from "@codebase/enumerrans-core";
import { LoggerService } from "@codebase/observability";

import { filterRowsOf, membersByTagOf } from "./filters-ingest.utilities";

import type { CatalogIds } from "../catalog-ingest/catalog-ingest.types";
import type { IngestedNumber } from "../numbers-ingest/numbers-ingest.types";
import type { FilterRow } from "./filters-ingest.types";
import type { EntityManager } from "typeorm";

/**
 * Builds every group's filters: one per tag beneath the root (its children the headings), one per distinct value,
 * and one per non-empty range. Each bitmap is built in the database from
 * its member numbers, so a filter's count is its bitmap's cardinality.
 */
@Injectable()
export class FiltersIngestService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(FiltersIngestService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Inserts one filter, its bitmap built from its members. */
  private async insertFilter(
    manager: EntityManager,
    row: FilterRow,
  ): Promise<void> {
    await manager.query(
      `insert into filters (group_id, slug, tag_id, value, start, "end", count, numbers, is_heading)
       values ($1, $2, $3, $4, $5, $6, $7, rb_build($8::int[]), $9)`,
      [
        row.groupId,
        row.slug,
        row.tagId,
        row.value,
        row.start,
        row.end,
        row.members.length,
        [...row.members],
        row.isHeading,
      ],
    );
  }

  // 🌎 Public Methods

  /** Empties `filters`, then writes every group's filters through `manager`. */
  async write(
    manager: EntityManager,
    numbers: readonly IngestedNumber[],
    ids: CatalogIds,
  ): Promise<void> {
    await manager.query("truncate filters");
    const membersByTag = membersByTagOf(numbers);

    for (const group of GROUPS) {
      const groupId = ids.groups.get(group.slug);
      if (groupId === undefined) {
        throw new Error(`The catalog has no row for ${group.slug}`);
      }

      for (const row of filterRowsOf({
        group,
        groupId,
        ids,
        membersByTag,
        numbers,
      })) {
        await this.insertFilter(manager, row);
      }
    }
  }
}
