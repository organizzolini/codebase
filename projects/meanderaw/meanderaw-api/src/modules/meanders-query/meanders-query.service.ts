import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { queryInputSchema } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import {
  AnalyticalIngestService,
  QuerySqlBinder,
  QuerySqlLevelService,
  QuerySqlPageService,
} from "@codebase/persistence";

import {
  ANALYTICAL_QUERY_THREADS,
  EXPANDED_MAXIMUM_LEVELS,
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
  GroupLevel,
  HeadingRow,
} from "./modules/meanders-headings/meanders-headings.types";
import type {
  AttributeCatalog,
  MeanderRow,
  NamedAttribute,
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
 * Pages the meanders a query keeps: one statement finds a level's headings, or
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
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly analyticalIngestService: AnalyticalIngestService,
    private readonly querySqlLevelService: QuerySqlLevelService,
    private readonly querySqlPageService: QuerySqlPageService,
  ) {}

  // 🔐 Private Fields

  /** Reads the query with each root written out. */
  private readonly expandedSchema = queryInputSchema({
    groupingLevels: EXPANDED_MAXIMUM_LEVELS,
    sortingLevels: EXPANDED_MAXIMUM_LEVELS,
  });

  /** Counts what the reader sent. */
  private readonly sentSchema = queryInputSchema();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The headings of each list, at most as many as could be opened. */
  private boundedOf(
    lists: readonly (null | readonly string[] | undefined)[],
  ): string[] {
    return lists.flatMap(
      (list) => list?.slice(0, EXPANDED_MAXIMUM_LEVELS) ?? [],
    );
  }

  /** Every attribute a query names, and every required one. */
  private async catalogOf(
    sent: QueryInputValue,
    { grouping, path }: GraphQLData<QueryInput>,
  ): Promise<AttributeCatalog> {
    // Not yet counted, so only as many headings as could be opened are read.
    const headings = this.boundedOf([grouping?.filters, path]);

    return this.queryLookupService.readAttributes([
      ...this.namedBy(sent),
      ...this.meandersHeadingsService.slugsOf(headings),
    ]);
  }

  /** The columns of the page's meanders, in the page's order. */
  private async meandersOf(ids: readonly string[]): Promise<MeanderRow[]> {
    if (ids.length === 0) return [];

    // Cast, so `in` keeps each type: several times faster here than `or`.
    const held = ids.map((_, index) => `$${String(index + 1)}::text::uuid`);
    const rows = await this.read<MeanderRow>({
      parameters: [...ids],
      sort: [`"meander".id`],
      sql: `select "meander".id, "meander".code, "meander"."columns", "meander"."rows", "meander".repeats, "meander".lattice, "meander".is_hardcoded, "meander".symmetrical_codes from meanders as "meander" where "meander".id in (${held.join(", ")})`,
    });
    const found = new Map(rows.map((row) => [row.id, row]));

    return ids.flatMap((id) => found.get(id) ?? []);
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
      ...(grouping?.levels ?? []),
      ...(sorting?.levels.map(({ field }) => field) ?? []),
      ...(selecting?.attributes ?? []),
    ];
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
      if (!attribute.isSelectable || attribute.level === "root") {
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
    const held = sorted.map((id) => `"link".meander_id = ${bind(id)}`);

    return {
      parameters,
      sort: [`"link".meander_id`, `"option"."value"`, `"option".slug`],
      sql: `select "link".meander_id, "option".id, "option".slug, "option".parent_id, "option"."value" from meander_attributes as "link" inner join attributes as "option" on "option".id = "link".attribute_id where ${named} and ${bounds} and (${held.join(" or ")})`,
    };
  }

  /** Each sort level's field, which must be one to sort by. */
  private sortingOf(
    levels: NonNullable<QueryInputValue["sorting"]>["levels"],
    catalog: AttributeCatalog,
  ): QuerySqlSorting[] {
    if (levels.length > SORTING_MAXIMUM_ATTRIBUTES) {
      throw this.queryLookupService.badInput(
        `A sorting takes at most ${String(SORTING_MAXIMUM_ATTRIBUTES)} attributes, and its roots stand for ${String(levels.length)}.`,
      );
    }

    return levels.map(({ field, order }) => {
      const attribute = this.queryLookupService.attributeOf(catalog, field);
      if (!attribute.isSortable || attribute.level !== "attribute") {
        throw this.queryLookupService.badInput(`${field} cannot be sorted by.`);
      }

      return { field, order };
    });
  }

  /** The level's headings, or the page's meanders where there is no level. */
  private async statementOf(
    {
      filtering,
      pagination,
    }: Pick<QueryInputValue, "filtering" | "pagination">,
    {
      catalog,
      level,
      opened,
      sorting,
    }: GroupingPlan & {
      catalog: AttributeCatalog;
      sorting: readonly QuerySqlSorting[];
    },
  ): Promise<SqlStatement> {
    const root = filtering?.root;
    const binder = new QuerySqlBinder();
    // Only what this statement reads is in the map's passes.
    const map = await this.meandersMapService.mapOf(
      {
        conditions: [
          ...(root ? this.meandersCheckService.conditionsOf(root) : []),
          // What opening each heading compares.
          ...opened.map(({ field, value }) => ({
            field,
            operator: "is" as const,
            values: [value],
          })),
        ],
        read: level ? [level.field.slug] : sorting.map(({ field }) => field),
      },
      catalog,
      binder,
    );
    const kept = {
      filter: root,
      page: {
        limit: pagination.size,
        offset: (pagination.page - 1) * pagination.size,
      },
      path: opened,
    };
    const statement = level
      ? await this.querySqlLevelService.compileLevel(
          { ...kept, field: level.field.slug, headings: level.headings },
          map,
          binder,
        )
      : await this.querySqlPageService.compilePage(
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
   * The statement for a page of headings or meanders, and what it selects.
   * @throws NOT_FOUND or BAD_USER_INPUT for a bad query.
   */
  public async compile(input: GraphQLData<QueryInput>): Promise<{
    catalog: AttributeCatalog;
    level: GroupLevel | undefined;
    pagination: QueryInputValue["pagination"];
    selected: NamedAttribute[];
    statement: SqlStatement;
  }> {
    const { grouping } = input;
    const sent = this.validated(
      {
        ...input,
        grouping: grouping ? { levels: grouping.levels } : null,
        path: null,
      },
      this.sentSchema,
    );
    const catalog = await this.catalogOf(sent, input);
    const query = this.writtenOut(input, catalog);
    const { level, opened } = this.meandersHeadingsService.plan(query, catalog);
    this.meandersCheckService.check(query.filtering?.root, catalog);
    // Checked at every level, though only meanders are sorted and selected.
    const selected = this.selectedOf(
      query.selecting?.attributes ?? [],
      catalog,
    );
    const sorting = this.sortingOf(query.sorting?.levels ?? [], catalog);

    return {
      catalog,
      level,
      pagination: query.pagination,
      selected,
      statement: await this.statementOf(query, {
        catalog,
        opened,
        sorting,
        ...(level && { level }),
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
    const { catalog, level, pagination, selected, statement } =
      await this.compile(input);

    if (level) {
      const headings = await this.read<HeadingRow>(statement);

      return this.meandersHeadingsService.pageOf(headings, {
        catalog,
        field: level.field,
        pagination,
      });
    }

    // A page with no meander is one row, its `id` null.
    const rows = await this.read<{ id: null | string; total: number }>(
      statement,
    );
    const ids = rows.flatMap(({ id }) => (id === null ? [] : [id]));
    const found = await this.meandersOf(ids);
    const selectionsOf = await this.selectionsOf(ids, selected);

    return {
      groups: null,
      meanders: found.map((row) => ({
        attributes: selectionsOf(row.id),
        code: row.code,
        columns: Number(row.columns),
        id: row.id,
        isHardcoded: row.is_hardcoded,
        lattice: row.lattice,
        repeats: Number(row.repeats),
        rows: Number(row.rows),
        symmetricalCodes:
          row.symmetrical_codes === "" ? [] : row.symmetrical_codes.split(","),
      })),
      pageInfo: { ...pagination, total: rows[0]?.total ?? 0 },
    };
  }
}
