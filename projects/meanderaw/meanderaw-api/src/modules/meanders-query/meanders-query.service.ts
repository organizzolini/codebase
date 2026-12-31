import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { queryInputSchema, QueryPathsService } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import {
  AnalyticalIngestService,
  QuerySqlBinder,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
} from "@codebase/persistence";

import {
  ANALYTICAL_QUERY_THREADS,
  EXPANDED_MAXIMUM_FACETS,
  SORTING_MAXIMUM_ATTRIBUTES,
} from "../../meanderaw-api.constants";
import { MeanderAttributeEntity } from "../meanders/meanders.entities";

import { MeandersCheckService } from "./modules/meanders-check/meanders-check.service";
import { MeandersHeadingsService } from "./modules/meanders-headings/meanders-headings.service";
import { MeandersMapService } from "./modules/meanders-map/meanders-map.service";
import { QueryLookupService } from "./modules/query-lookup/query-lookup.service";

import type { MeanderEntity } from "../meanders/meanders.entities";
import type { MeandersPageEntity } from "./meanders-query.entities";
import type {
  GroupingPlan,
  HeadingRow,
} from "./modules/meanders-headings/meanders-headings.types";
import type {
  AttributeCatalog,
  MeanderRow,
  NamedAttribute,
  PageRow,
  SelectionRow,
  SqlStatement,
} from "./modules/query-lookup/query-lookup.types";
import type {
  GraphQLData,
  QueryInput,
  QueryInputValue,
} from "@codebase/interface";
import type { QuerySqlSorting } from "@codebase/persistence";

/**
 * Pages the meanders a query keeps: one statement finds a facet's headings, or
 * the page's meanders, whose columns and selected values two more read.
 */
@Injectable()
export class MeandersQueryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly meandersCheckService: MeandersCheckService,
    private readonly meandersHeadingsService: MeandersHeadingsService,
    private readonly meandersMapService: MeandersMapService,
    private readonly queryLookupService: QueryLookupService,
    private readonly queryPathsService: QueryPathsService,
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly analyticalIngestService: AnalyticalIngestService,
    private readonly querySqlGroupingService: QuerySqlGroupingService,
    private readonly querySqlPaginationService: QuerySqlPaginationService,
  ) {}

  // 🔐 Private Fields

  /** Reads the query with each root written out. */
  private readonly expandedSchema = queryInputSchema({
    groupingFacets: EXPANDED_MAXIMUM_FACETS,
    sortingFacets: EXPANDED_MAXIMUM_FACETS,
  });

  /** Counts what the reader sent. */
  private readonly sentSchema = queryInputSchema();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every attribute the queries name, counted as sent, and every required one. */
  private async catalogOf(
    queries: readonly GraphQLData<QueryInput>[],
  ): Promise<AttributeCatalog> {
    const input = this.queryPathsService.firstOf(queries);
    const sent = this.validated({ ...input, path: null }, this.sentSchema);
    // Not yet counted, so only as many headings as could be opened are read.
    const headings = queries.flatMap(
      ({ path }) => path?.slice(0, EXPANDED_MAXIMUM_FACETS) ?? [],
    );

    return this.queryLookupService.readAttributes([
      ...this.namedBy(sent),
      ...this.meandersHeadingsService.slugsOf(headings),
    ]);
  }

  /** The columns of the pages' meanders, by id. */
  private async meandersOf(
    ids: readonly string[],
  ): Promise<Map<string, MeanderRow>> {
    if (ids.length === 0) return new Map();

    // Cast, so `in` keeps each type: several times faster here than `or`.
    const held = ids.map((_, index) => `$${String(index + 1)}::text::uuid`);
    const rows = await this.read<MeanderRow>({
      parameters: [...ids],
      sort: [`"meander".id`],
      sql: `select "meander".id, "meander".code, "meander"."columns", "meander"."rows", "meander".repeats, "meander".lattice, "meander".is_hardcoded, "meander".symmetrical_codes from meanders as "meander" where "meander".id in (${held.join(", ")})`,
    });

    return new Map(rows.map((row) => [row.id, row]));
  }

  /** Every slug the counted parts of a query name. */
  private namedBy({
    filtering,
    grouping,
    selecting,
    sorting,
  }: QueryInputValue): string[] {
    return [
      ...(filtering ? this.meandersCheckService.slugsOf(filtering.root) : []),
      ...(grouping?.facets ?? []),
      ...(sorting?.facets.map(({ field }) => field) ?? []),
      ...(selecting?.attributes ?? []),
    ];
  }

  /** A page for each query, alike but for their paths, from one statement. */
  private async pagesOf(
    queries: readonly GraphQLData<QueryInput>[],
  ): Promise<GraphQLData<MeandersPageEntity>[]> {
    const { catalog, facet, pagination, selected, statement } =
      await this.compile(queries);

    if (facet) {
      const headings = await this.read<HeadingRow>(statement);

      return this.queryPathsService
        .rowsOf(headings, queries.length)
        .map((rows) =>
          this.meandersHeadingsService.pageOf(rows, {
            catalog,
            field: facet,
            pagination,
          }),
        );
    }

    // A page with no meander is one row, its `id` null.
    const rows = await this.read<PageRow>(statement);
    // Once each: a meander may be on several paths' pages.
    const ids = [
      ...new Set(rows.flatMap(({ id }) => (id === null ? [] : [id]))),
    ];
    const found = await this.meandersOf(ids);
    const selectionsOf = await this.selectionsOf(ids, selected);

    return this.queryPathsService.rowsOf(rows, queries.length).map((page) => ({
      groups: null,
      meanders: page
        .flatMap(({ id }) => found.get(id ?? "") ?? [])
        .map((row) => ({
          attributes: selectionsOf(row.id),
          code: row.code,
          columns: Number(row.columns),
          id: row.id,
          isHardcoded: row.is_hardcoded,
          lattice: row.lattice,
          repeats: Number(row.repeats),
          rows: Number(row.rows),
          symmetricalCodes:
            row.symmetrical_codes === ""
              ? []
              : row.symmetrical_codes.split(","),
        })),
      pageInfo: { ...pagination, total: page[0]?.total ?? 0 },
    }));
  }

  /** Runs one statement on the copies. */
  private async read<Row extends object>({
    parameters,
    sort,
    sql,
  }: SqlStatement): Promise<Row[]> {
    return this.analyticalIngestService.query<Row>(
      this.dataSource,
      { sort, sql, threads: ANALYTICAL_QUERY_THREADS },
      parameters,
    );
  }

  /** The attributes selected. @throws as `compile` does. */
  private selectedOf(
    slugs: readonly string[],
    catalog: AttributeCatalog,
  ): NamedAttribute[] {
    return [...new Set(slugs)].map((slug) => {
      const attribute = this.queryLookupService.attributeOf(catalog, slug);
      if (!attribute.isSelectable || attribute.kind === "root") {
        throw this.queryLookupService.badInput(`${slug} cannot be selected.`);
      }

      return attribute;
    });
  }

  /**
   * The values each meander of a page holds of the selected attributes: a
   * number as its text, 0 where none is stored, else slugs.
   */
  private async selectionsOf(
    ids: readonly string[],
    selected: readonly NamedAttribute[],
  ): Promise<(meanderId: string) => NonNullable<MeanderEntity["attributes"]>> {
    const rows =
      ids.length === 0 || selected.length === 0
        ? []
        : await this.read<SelectionRow>(this.selectionStatement(ids, selected));
    const rowsOf = new Map<string, SelectionRow[]>();

    for (const row of rows) {
      const held = rowsOf.get(row.meander_id);
      if (held) held.push(row);
      else rowsOf.set(row.meander_id, [row]);
    }

    return (meanderId) =>
      selected.map(({ id, slug, valueType }) => {
        const found = (rowsOf.get(meanderId) ?? []).filter(
          (row) => row.id === id || row.parent_id === id,
        );
        const isNumber = valueType === AttributeValueType.NUMBER;
        const numbers =
          found.length === 0 ? ["0"] : found.map(({ value }) => String(value));

        return Object.assign(new MeanderAttributeEntity(), {
          slug,
          values: isNumber ? numbers : found.map((row) => row.slug),
        });
      });
  }

  /** The statement reading the selected values of the page's meanders. */
  private selectionStatement(
    ids: readonly string[],
    selected: readonly NamedAttribute[],
  ): SqlStatement {
    const parameters: unknown[] = [];
    const bind = (id: string): string => `$${String(parameters.push(id))}`;
    // On the joined row: a subquery per field reads the attributes again.
    const named = this.queryLookupService.namesSql(bind, selected, `"option".`);
    const sorted = ids.toSorted();
    // Bounds as well as each id, so row groups are skipped.
    const bounds = `"link".meander_id between ${bind(sorted[0] ?? "")} and ${bind(sorted.at(-1) ?? "")}`;
    // Cast, so `in` keeps the type: 30 times faster for thousands than `or`.
    const held = sorted.map((id) => `${bind(id)}::text::uuid`);

    return {
      parameters,
      sort: [`"link".meander_id`, `"option"."value"`, `"option".slug`],
      sql: `select "link".meander_id, "option".id, "option".slug, "option".parent_id, "option"."value" from meander_attributes as "link" inner join attributes as "option" on "option".id = "link".attribute_id where ${named} and ${bounds} and "link".meander_id in (${held.join(", ")})`,
    };
  }

  /** Each sort facet's field, which must be one to sort by. */
  private sortingOf(
    facets: NonNullable<QueryInputValue["sorting"]>["facets"],
    catalog: AttributeCatalog,
  ): QuerySqlSorting[] {
    if (facets.length > SORTING_MAXIMUM_ATTRIBUTES) {
      throw this.queryLookupService.badInput(
        `A sorting takes at most ${String(SORTING_MAXIMUM_ATTRIBUTES)} attributes, and its roots stand for ${String(facets.length)}.`,
      );
    }

    return facets.map(({ field, order }) => {
      const attribute = this.queryLookupService.attributeOf(catalog, field);
      if (!attribute.isSortable || attribute.kind !== "attribute") {
        throw this.queryLookupService.badInput(`${field} cannot be sorted by.`);
      }

      return { field, order };
    });
  }

  /** Each path's headings, or its meanders where there is no facet. */
  private async statementOf(
    {
      filtering,
      pagination,
    }: Pick<QueryInputValue, "filtering" | "pagination">,
    {
      catalog,
      facet,
      paths,
      sorting,
    }: Pick<GroupingPlan, "facet"> & {
      catalog: AttributeCatalog;
      paths: readonly GroupingPlan["opened"][];
      sorting: readonly QuerySqlSorting[];
    },
  ): Promise<SqlStatement> {
    const root = filtering?.root;
    const binder = new QuerySqlBinder();
    const map = this.meandersMapService.mapOf(catalog);
    const kept = {
      filter: root,
      page: {
        limit: pagination.size,
        offset: (pagination.page - 1) * pagination.size,
      },
      paths,
    };
    const statement = facet
      ? await this.querySqlGroupingService.compileFacet(
          { ...kept, field: facet.slug },
          map,
          binder,
        )
      : await this.querySqlPaginationService.compilePage(
          { ...kept, sorting },
          map,
          binder,
        );

    return { ...statement, parameters: [...binder.parameters] };
  }

  /** The query checked against a schema's limits. */
  private validated(
    input: GraphQLData<QueryInput>,
    schema: ReturnType<typeof queryInputSchema>,
  ): QueryInputValue {
    if (input.viewing) {
      throw this.queryLookupService.badInput(
        "Meanderaw keeps no views: send the filtering, grouping, selecting and sorting of the query itself.",
      );
    }
    const parsed = schema.safeParse(input);

    if (parsed.success) return parsed.data;

    throw this.queryLookupService.badInput(
      parsed.error.issues.map(({ message }) => message).join(" "),
    );
  }

  /**
   * The query with each root written out. A filter's is once the limits have
   * counted it as sent.
   */
  private writtenOut(
    input: GraphQLData<QueryInput>,
    catalog: AttributeCatalog,
  ): QueryInputValue {
    const query = this.validated(
      this.queryLookupService.expandedQuery(input, catalog),
      this.expandedSchema,
    );

    return this.queryLookupService.expandedFilter(query, catalog);
  }

  // 🌎 Public Methods

  /**
   * The statement for the pages of queries alike but for their paths, and what
   * it selects.
   * @throws NOT_FOUND or BAD_USER_INPUT for a bad query.
   */
  public async compile(queries: readonly GraphQLData<QueryInput>[]): Promise<{
    catalog: AttributeCatalog;
    facet: NamedAttribute | undefined;
    pagination: QueryInputValue["pagination"];
    selected: NamedAttribute[];
    statement: SqlStatement;
  }> {
    const catalog = await this.catalogOf(queries);
    const plans = queries.map((each) => {
      const query = this.writtenOut(each, catalog);

      return { query, ...this.meandersHeadingsService.plan(query, catalog) };
    });
    // Equally deep, so every path opens the same facet.
    const { facet, query } = this.queryPathsService.firstOf(plans);
    this.meandersCheckService.check(query.filtering?.root, catalog);
    // Checked at every facet, though only meanders are sorted and selected.
    const selected = this.selectedOf(
      query.selecting?.attributes ?? [],
      catalog,
    );
    const sorting = this.sortingOf(query.sorting?.facets ?? [], catalog);

    return {
      catalog,
      facet,
      pagination: query.pagination,
      selected,
      statement: await this.statementOf(query, {
        catalog,
        paths: plans.map(({ opened }) => opened),
        sorting,
        ...(facet && { facet }),
      }),
    };
  }

  /**
   * A page of headings, or of the path's meanders, with totals.
   * @throws as `compile` does.
   */
  public async meanders(
    input: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<MeandersPageEntity>> {
    return this.queryPathsService.firstOf(await this.pagesOf([input]));
  }

  /**
   * What `meanders` answers for each path, all from one statement.
   * @throws as `compile` does, or BAD_USER_INPUT for bad paths.
   */
  public async meandersByPath(
    input: GraphQLData<QueryInput>,
    paths: readonly (readonly string[])[],
  ): Promise<GraphQLData<MeandersPageEntity>[]> {
    return this.pagesOf(this.queryPathsService.queriesOf(input, paths));
  }
}
