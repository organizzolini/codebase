import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { GraphQLError } from "graphql";
import { DataSource } from "typeorm";

import { QueryRootsService } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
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
import type {
  GraphQLData,
  QueryInput,
  QueryInputValue,
} from "@codebase/interface";

/**
 * Turns the slugs a query names into attributes, read from the DuckLake copies
 * the meanders themselves are read from, and refuses the ones it cannot read.
 */
@Injectable()
export class QueryLookupService {
  // 🏗 Dependency Injection

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly analyticalIngestService: AnalyticalIngestService,
    private readonly queryRootsService: QueryRootsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Each root's fields that can be grouped or sorted, in its place; levels naming
   * no root are kept, repeats and all.
   */
  private expandedLevels(
    levels: readonly string[],
    { bySlug }: AttributeCatalog,
    can: "isGroupable" | "isSortable",
  ): string[] {
    if (levels.every((slug) => bySlug.get(slug)?.level !== "root")) {
      return [...levels];
    }
    const rows = [...bySlug.values()];
    const slugOf = new Map(rows.map(({ id, slug }) => [id, slug]));
    // Rows are in menu order, so a place among them is an order.
    const offered = rows.flatMap((row, order) => {
      if (row.level === "root") return [{ parents: [], slug: row.slug }];
      if (!row[can]) return [];
      const parent = slugOf.get(row.parentId ?? "") ?? "";

      return [{ parents: [{ order, slug: parent }], slug: row.slug }];
    });

    return this.queryRootsService.expandRoots(levels, offered);
  }

  // 🌎 Public Methods

  /**
   * The attribute of a slug.
   * @throws a `NOT_FOUND` error naming it.
   */
  public attributeOf(
    { bySlug }: AttributeCatalog,
    slug: string,
    kind = "attribute",
  ): NamedAttribute {
    const attribute = bySlug.get(slug);

    if (attribute === undefined) throw this.notFound(slug, kind);

    return attribute;
  }

  /** A query that cannot be answered, as `BAD_USER_INPUT`. */
  public badInput(message: string): GraphQLError {
    return new GraphQLError(message, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }

  /**
   * The query with each root's `ANY` written as its attributes. Numbers list no
   * values here, so only categories are.
   */
  public expandedFilter<Query extends Pick<QueryInputValue, "filtering">>(
    query: Query,
    { bySlug }: AttributeCatalog,
  ): Query {
    const { filtering } = query;

    if (!filtering) return query;

    const rows = [...bySlug.values()];
    const slugOf = new Map(rows.map(({ id, slug }) => [id, slug]));
    // Rows are in menu order, so a place among them is an order. A row whose
    // parent was not read keeps its id, so it is never taken for a root.
    const offered = rows.map(
      ({ isFilterable, level, parentId, slug }, order) => ({
        isFilterable,
        parents:
          level === "root"
            ? []
            : [{ order, slug: slugOf.get(parentId ?? "") ?? parentId ?? "" }],
        slug,
      }),
    );

    return {
      ...query,
      filtering: {
        root: this.queryRootsService.expandRootFilters(filtering.root, offered),
      },
    };
  }

  /**
   * The query with each root it groups or sorts by written as its fields that can
   * be, in their order.
   */
  public expandedQuery<
    Query extends Pick<GraphQLData<QueryInput>, "grouping" | "sorting">,
  >(query: Query, catalog: AttributeCatalog): Query {
    const { grouping, sorting } = query;

    return {
      ...query,
      ...(grouping && {
        grouping: {
          ...grouping,
          levels: this.expandedLevels(grouping.levels, catalog, "isGroupable"),
        },
      }),
      ...(sorting && {
        sorting: {
          // A field sorted by again orders nothing its first place left.
          levels: sorting.levels
            .flatMap(({ field, order }) =>
              this.expandedLevels([field], catalog, "isSortable").map(
                (each) => ({
                  field: each,
                  order,
                }),
              ),
            )
            .filter(
              ({ field }, index, all) =>
                all.findIndex((level) => level.field === field) === index,
            ),
        },
      }),
    };
  }

  /** A number heading's number, `0-125` being 0.125, else undefined. */
  public headingNumber(slug: string): number | undefined {
    const number = /^\d+(?:-\d+)?$/u.test(slug)
      ? Number(slug.replace("-", "."))
      : Number.NaN;

    return Number.isFinite(number) ? number : undefined;
  }

  /** A number's heading, whose slug may hold no dot. */
  public headingSlug(number: number): string {
    return String(number).replace(".", "-");
  }

  /**
   * Matches an attribute row that is a picked value, or a picked field's value.
   */
  public namesSql(
    bind: (id: string) => string,
    picks: readonly NamedAttribute[],
    table = "",
  ): string {
    const terms = picks.map(
      ({ id, level }) =>
        `${table}${level === "attribute" ? "parent_id" : "id"} = ${bind(id)}`,
    );

    return `(${terms.join(" or ")})`;
  }

  /** A `NOT_FOUND` error that names the slug. */
  public notFound(slug: string, kind: string): GraphQLError {
    return new GraphQLError(`No ${kind} is named ${slug}.`, {
      extensions: { code: "NOT_FOUND" },
    });
  }

  /**
   * The attributes among `slugs` that exist, every required one, a root's
   * fields, and each one's values, a number's apart; in menu order.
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
        // An attribute's values, or a root's fields.
        `parent_id in (select id from attributes where ${any})`,
        // The values of the attributes under a root.
        `parent_id in (select id from attributes where parent_id in (select id from attributes where ${any}))`,
      );
    }
    const rows = await this.analyticalIngestService.query<NamedAttributeRow>(
      this.dataSource,
      {
        sort: ["rank", `"value"`, "slug", "id"],
        sql: `select id, slug, "name", note, parent_id, is_filterable, is_filter_required, is_groupable, is_selectable, is_sortable, "value", value_type, ${ATTRIBUTE_LEVEL_SQL} as level
from attributes where ${terms.join(" or ")}`,
        threads: ANALYTICAL_QUERY_THREADS,
      },
      named,
    );
    const numbers = new Map(
      rows.flatMap(({ id, value_type }) =>
        value_type === AttributeValueType.NUMBER
          ? [[id, new Map<string, number>()] as const]
          : [],
      ),
    );
    const attributes: NamedAttribute[] = [];

    for (const row of rows) {
      numbers.get(row.parent_id ?? "")?.set(row.id, row.value ?? 0);
      // A number is compared, so its values are not named but by themselves.
      if (!numbers.has(row.parent_id ?? "") || named.includes(row.slug)) {
        attributes.push({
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
        });
      }
    }

    return {
      bySlug: new Map(
        attributes.map((attribute) => [attribute.slug, attribute]),
      ),
      numbers,
      required: attributes.filter(({ isRequired }) => isRequired),
    };
  }
}
