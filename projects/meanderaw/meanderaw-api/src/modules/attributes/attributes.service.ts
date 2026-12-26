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
import { AnalyticalIngestService } from "@codebase/persistence";

import {
  ANALYTICAL_QUERY_THREADS,
  CATEGORY_OPERATORS,
  NUMBER_OPERATORS,
  SORTING_MAXIMUM_ATTRIBUTES,
} from "../../meanderaw-api.constants";

import { ATTRIBUTES_SORT, ATTRIBUTES_SQL } from "./attributes.constants";

import type { AttributeRow } from "./attributes.types";
import type { GraphQLData } from "@codebase/interface";
import type {
  Attribute,
  AttributeDefaultFilter,
  Attributes,
} from "@codebase/interface/attributes";

/**
 * Reads everything a meander query can name from the DuckLake copies of the
 * attributes and their links, and keeps the answer until they change.
 */
@Injectable()
export class AttributesService {
  // 🏗 Dependency Injection

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly analyticalIngestService: AnalyticalIngestService,
  ) {}

  // 🔐 Private Fields

  /** The one answer kept, and the snapshot read before it. */
  private latest:
    | undefined
    | { answer: Promise<GraphQLData<Attributes>>; snapshot: string };

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One attribute as the strips offer it, given its place and values. */
  private attribute(
    row: AttributeRow,
    { order, values }: { order: number; values: readonly AttributeRow[] },
  ): GraphQLData<Attribute> {
    // A root counts nothing: no meander links to it or to a value under it.
    const count = row.level === "root" ? null : Number(row.count ?? 0);
    const strips = this.strips(row);

    return {
      count,
      defaultFilter: this.defaultFilter(row, values),
      groupingSteps: null,
      icon: row.icon,
      implies: null,
      isDisabled: count === 0,
      isDiscrete: row.value_type === AttributeValueType.CATEGORY,
      isFilterable: row.is_filterable,
      isFilteringRequired: row.is_filter_required,
      isGroupable: row.is_groupable,
      isGroupingDefault: row.is_group_default,
      isGroupingRequired: false,
      // A meander holds several of a category's values, one of a number's.
      isMultivalued:
        row.value_type === null
          ? null
          : row.value_type === AttributeValueType.CATEGORY,
      isNumeric: row.value_type === AttributeValueType.NUMBER,
      isSelectable: row.is_selectable,
      isSelectingDefault: row.is_selected_default,
      isSortable: row.is_sortable,
      isSortingDefault: row.is_sorted_default,
      link: row.link,
      name: row.name,
      note: row.note ?? "",
      operators: this.operators(row),
      parent: row.level === "value" ? row.parent_slug : null,
      parents:
        row.parent_slug === null ? [] : [{ order, slug: row.parent_slug }],
      section: row.section,
      slug: row.slug,
      strips,
      value: row.value,
      valueType: row.value_type,
    };
  }

  /** Every attribute as the copies hold it now. */
  private async build(): Promise<GraphQLData<Attributes>> {
    const rows = await this.analyticalIngestService.query<AttributeRow>(
      this.dataSource,
      {
        sort: ATTRIBUTES_SORT,
        sql: ATTRIBUTES_SQL,
        threads: ANALYTICAL_QUERY_THREADS,
      },
    );
    // A value's stored rank only orders it: its place is its own in the answer.
    const places = new Map<string, number>();
    const valuesOf = new Map<null | string, AttributeRow[]>();

    for (const row of rows) {
      if (row.level !== "value") continue;

      const values = valuesOf.get(row.parent_slug) ?? [];
      valuesOf.set(row.parent_slug, values);
      places.set(row.slug, values.push(row));
    }

    return {
      attributes: rows.map((row) =>
        this.attribute(row, {
          order: places.get(row.slug) ?? row.rank,
          values: valuesOf.get(row.slug) ?? [],
        }),
      ),
      limits: {
        filterNodes: FILTER_MAXIMUM_NODES,
        groupingFilters: GROUPING_MAXIMUM_FILTERS,
        groupingLevels: GROUPING_MAXIMUM_LEVELS,
        selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
        sortingAttributes: SORTING_MAXIMUM_ATTRIBUTES,
        sortingLevels: SORTING_MAXIMUM_LEVELS,
      },
      metrics: [],
    };
  }

  /** The filter on the value of that number, else on the first value. */
  private defaultFilter(
    { default_value: number, value_type: valueType }: AttributeRow,
    values: readonly AttributeRow[],
  ): GraphQLData<AttributeDefaultFilter> | null {
    const start = values.find(({ value }) => value === number) ?? values[0];

    if (number === null || start === undefined) return null;

    // A number is filtered by itself, a category by its value's slug.
    const picked =
      valueType === AttributeValueType.NUMBER
        ? String(start.value)
        : start.slug;

    return { operator: ConditionOperator.IS, values: [picked] };
  }

  /** Drops a failed build, unless a newer one has replaced it. */
  private forget(answer: Promise<GraphQLData<Attributes>>): void {
    if (this.latest?.answer === answer) this.latest = undefined;
  }

  /** What a condition on it may compare with; only an attribute takes one. */
  private operators(row: AttributeRow): ConditionOperator[] {
    if (!row.is_filterable || row.level !== "attribute") return [];

    return [
      ...(row.value_type === AttributeValueType.NUMBER
        ? NUMBER_OPERATORS
        : CATEGORY_OPERATORS),
    ];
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

  // 🌎 Public Methods

  /** Every attribute and limit, rebuilt once the copies change. */
  public async findAll(): Promise<GraphQLData<Attributes>> {
    // Read before the rows: a refresh in between only costs another build.
    const snapshot = await this.analyticalIngestService.readSnapshot(
      this.dataSource,
    );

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
