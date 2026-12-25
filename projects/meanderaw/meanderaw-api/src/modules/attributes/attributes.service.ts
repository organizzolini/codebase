import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
  GROUPING_MAXIMUM_LEVELS,
  QueryStrip,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_LEVELS,
} from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import { queryAnalytical, readAnalyticalSnapshot } from "@codebase/persistence";

import { ANALYTICAL_QUERY_THREADS } from "../../meanderaw-api.constants";

import { ATTRIBUTES_SORT, ATTRIBUTES_SQL } from "./attributes.constants";

import type { AttributeRow } from "./attributes.types";
import type { GraphQLData } from "@codebase/interface";
import type { Attribute, Attributes } from "@codebase/interface/attributes";

/**
 * Reads everything a meander query can name from the DuckLake copies of the
 * attributes and their links, and keeps the answer until they change.
 */
@Injectable()
export class AttributesService {
  // 🏗 Dependency Injection

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  /** The one answer kept, and the snapshot read before it. */
  private latest:
    | undefined
    | { answer: Promise<GraphQLData<Attributes>>; snapshot: string };

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One attribute as the strips offer it. */
  private attribute(row: AttributeRow): GraphQLData<Attribute> {
    const count = Number(row.count ?? 0);
    const strips = this.strips(row);

    return {
      count,
      icon: row.icon,
      isDisabled: count === 0,
      isDiscrete: row.options !== null,
      isFilteringRequired: row.is_filter_required,
      isGroupingDefault: row.is_group_default,
      isNumeric: Number(row.numbers ?? 0) > 0,
      isSelectingDefault: row.is_selected_default,
      isSortingDefault: row.is_sorted_default,
      link: row.link,
      name: row.name,
      note: row.note ?? "",
      operators: row.is_filterable ? [ConditionOperator.IS] : [],
      parent: row.level === "value" ? row.parent_slug : null,
      section: row.section,
      slug: row.slug,
      strips,
      value: row.value,
      valueType: this.valueType(row),
    };
  }

  /** Every attribute as the copies hold it now. */
  private async build(): Promise<GraphQLData<Attributes>> {
    const rows = await queryAnalytical<AttributeRow>(this.dataSource, {
      sort: ATTRIBUTES_SORT,
      sql: ATTRIBUTES_SQL,
      threads: ANALYTICAL_QUERY_THREADS,
    });

    return {
      attributes: rows.map((row) => this.attribute(row)),
      limits: {
        filterNodes: FILTER_MAXIMUM_NODES,
        groupingFilters: GROUPING_MAXIMUM_FILTERS,
        groupingLevels: GROUPING_MAXIMUM_LEVELS,
        selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
        sortingLevels: SORTING_MAXIMUM_LEVELS,
      },
      metrics: [],
    };
  }

  /** Drops a failed build, unless a newer one has replaced it. */
  private forget(answer: Promise<GraphQLData<Attributes>>): void {
    if (this.latest?.answer === answer) this.latest = undefined;
  }

  /** The strips whose flag the attribute sets. */
  private strips(row: AttributeRow): QueryStrip[] {
    const offered: [boolean, QueryStrip][] = [
      [row.is_filterable, QueryStrip.FILTER],
      [row.is_groupable, QueryStrip.GROUP],
      [row.is_selectable, QueryStrip.SELECT],
      [row.is_sortable, QueryStrip.SORT],
    ];

    return offered.flatMap(([isOffered, strip]) => (isOffered ? [strip] : []));
  }

  /** The kind of values an attribute holds; null for any other row. */
  private valueType(row: AttributeRow): AttributeValueType | null {
    if (row.level !== "attribute") return null;

    return Number(row.numbers ?? 0) > 0
      ? AttributeValueType.NUMBER
      : AttributeValueType.CATEGORY;
  }

  // 🌎 Public Methods

  /** Every attribute and limit, rebuilt once the copies change. */
  public async findAll(): Promise<GraphQLData<Attributes>> {
    // Read before the rows: a refresh in between only costs another build.
    const snapshot = await readAnalyticalSnapshot(this.dataSource);

    // Nothing awaits between these lines, so requests arriving together share a build.
    if (this.latest?.snapshot !== snapshot) {
      this.latest = { answer: this.build(), snapshot };
    }
    const { answer } = this.latest;

    try {
      return await answer;
    } catch (error) {
      this.forget(answer);
      throw error;
    }
  }
}
