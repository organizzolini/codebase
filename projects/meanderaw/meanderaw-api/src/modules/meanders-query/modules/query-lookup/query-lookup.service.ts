import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { AnalyticalIngestService } from "@codebase/persistence";

import {
  ANALYTICAL_QUERY_THREADS,
  ATTRIBUTE_LEVEL_SQL,
} from "../../../../meanderaw-api.constants";

import type {
  AttributeCatalog,
  NamedAttribute,
  NamedAttributeRow,
} from "./query-lookup.types";

/**
 * Turns the slugs a query names into attributes, read from the DuckLake copies
 * the meanders themselves are read from.
 */
@Injectable()
export class QueryLookupService {
  // 🏗 Dependency Injection

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly analyticalIngestService: AnalyticalIngestService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The attributes among `slugs` that exist, every required one, a root's
   * fields, and each category's values; in menu order.
   */
  public async readAttributes(
    slugs: readonly string[],
  ): Promise<AttributeCatalog> {
    // A database takes no null byte, so no attribute has one in its slug.
    const named = [...new Set(slugs)].filter((slug) => !slug.includes("\0"));
    const slugged = named.map((_, index) => `slug = $${String(index + 1)}`);
    const terms = ["is_filter_required", ...slugged];
    if (slugged.length > 0) {
      const any = `(${slugged.join(" or ")})`;
      terms.push(
        // A category's values, or a root's fields.
        `parent_id in (select id from attributes where (value_type = 'category' or value_type is null) and ${any})`,
        // The values of the categories under a root.
        `parent_id in (select id from attributes where value_type = 'category' and parent_id in (select id from attributes where value_type is null and ${any}))`,
      );
    }
    const rows = await this.analyticalIngestService.query<NamedAttributeRow>(
      this.dataSource,
      {
        sort: ["rank", `"value"`, "slug", "id"],
        sql: `select id, slug, "name", note, parent_id, is_filterable, is_filter_required, is_groupable, is_selectable, is_sortable, value_type, ${ATTRIBUTE_LEVEL_SQL} as level
from attributes where ${terms.join(" or ")}`,
        threads: ANALYTICAL_QUERY_THREADS,
      },
      named,
    );
    const attributes = rows.map((row): NamedAttribute => ({
      id: row.id,
      isFilterable: row.is_filterable,
      isGroupable: row.is_groupable,
      isRequired: row.is_filter_required,
      isSelectable: row.is_selectable,
      isSortable: row.is_sortable,
      level: row.level,
      name: row.name,
      note: row.note,
      parentId: row.parent_id,
      slug: row.slug,
      valueType: row.value_type,
    }));

    return {
      bySlug: new Map(
        attributes.map((attribute) => [attribute.slug, attribute]),
      ),
      required: attributes.filter(({ isRequired }) => isRequired),
    };
  }
}
