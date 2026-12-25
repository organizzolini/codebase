import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { queryInputSchema } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import {
  compileFilter,
  compileHeading,
  queryAnalytical,
  QuerySqlBinder,
} from "@codebase/persistence";

import { ANALYTICAL_QUERY_THREADS } from "../../meanderaw-api.constants";
import { MeanderAttributeEntity } from "../meanders/meanders.entities";

import { GroupingSqlService } from "./modules/grouping-sql/grouping-sql.service";
import { MeandersCheckService } from "./modules/meanders-check/meanders-check.service";
import { MeandersMapService } from "./modules/meanders-map/meanders-map.service";
import { QueryLookupService } from "./modules/query-lookup/query-lookup.service";
import {
  attributeOf,
  badInput,
  headingSlug,
  namesSql,
} from "./modules/query-lookup/query-lookup.utilities";
import { SortingSqlService } from "./modules/sorting-sql/sorting-sql.service";

import type { MeanderEntity } from "../meanders/meanders.entities";
import type { MeandersPageEntity } from "./meanders-query.entities";
import type {
  GroupLevel,
  HeadingRow,
} from "./modules/grouping-sql/grouping-sql.types";
import type {
  AttributeCatalog,
  NamedAttribute,
  SelectionRow,
  SqlStatement,
} from "./modules/query-lookup/query-lookup.types";
import type {
  FoundMeanderRow,
  MeanderPageRow,
  PageInput,
  SortKey,
} from "./modules/sorting-sql/sorting-sql.types";
import type {
  GraphQLData,
  QueryInput,
  QueryInputValue,
} from "@codebase/interface";
import type { QuerySqlHeading } from "@codebase/persistence";

/**
 * Pages the meanders a query keeps: one statement finds a level's headings, or
 * the page's meanders, whose selected values a second reads.
 */
@Injectable()
export class MeandersQueryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly groupingSqlService: GroupingSqlService,
    private readonly meandersCheckService: MeandersCheckService,
    private readonly meandersMapService: MeandersMapService,
    private readonly queryLookupService: QueryLookupService,
    private readonly sortingSqlService: SortingSqlService,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  // 🔐 Private Fields

  private readonly querySchema = queryInputSchema();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every attribute a query names, and every required one. */
  private async catalogOf(query: QueryInputValue): Promise<AttributeCatalog> {
    const root = query.filtering?.root;
    const levels = query.sorting?.levels ?? [];

    return this.queryLookupService.readAttributes([
      ...(root ? this.meandersCheckService.slugsOf(root) : []),
      ...this.groupingSqlService.slugsOf(query),
      ...levels.map(({ field }) => field),
      ...(query.selecting?.attributes ?? []),
    ]);
  }

  /**
   * The statement selecting the `id` of each meander the filter and the opened
   * headings keep, over the shared builder's condition.
   */
  private async filteredOf(
    root: NonNullable<QueryInputValue["filtering"]>["root"] | undefined,
    opened: readonly QuerySqlHeading[],
    catalog: AttributeCatalog,
  ): Promise<Omit<SqlStatement, "sort">> {
    const binder = new QuerySqlBinder();
    const map = this.meandersMapService.mapOf(
      [
        ...(root ? this.meandersCheckService.slugsOf(root) : []),
        ...opened.map(({ field }) => field),
      ],
      catalog,
      binder,
    );
    const conditions = await Promise.all([
      compileFilter(root, map, binder),
      ...opened.map(async (heading) => compileHeading(heading, map, binder)),
    ]);

    return {
      parameters: [...binder.parameters],
      sql: `select ${map.items.id} as "id" from ${map.items.from} where ${conditions.join(" and ")}`,
    };
  }

  /** A page of headings, with the meanders and headings there are in all. */
  private headingsPage(
    rows: readonly HeadingRow[],
    {
      level,
      pagination,
    }: { level: GroupLevel; pagination: QueryInputValue["pagination"] },
  ): GraphQLData<MeandersPageEntity> {
    return {
      groups: {
        headings: rows.flatMap(({ count, name, note, slug, value }) => {
          if (slug === null || name === null || count === null) return [];

          const isNumber = level.field.valueType === AttributeValueType.NUMBER;
          const heading =
            isNumber && value !== null ? headingSlug(value) : slug;

          return [
            {
              count,
              filter: `${level.field.slug}/${heading}`,
              metrics: [],
              name,
              note,
            },
          ];
        }),
        pageInfo: { ...pagination, total: rows[0]?.total ?? 0 },
      },
      meanders: null,
      pageInfo: { ...pagination, total: rows[0]?.items ?? 0 },
    };
  }

  /** Runs one statement on the copies. */
  private async read<Row extends object>({
    parameters,
    sort,
    sql,
  }: SqlStatement): Promise<Row[]> {
    return queryAnalytical<Row>(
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
      const attribute = attributeOf(catalog, slug);
      if (!attribute.isSelectable || attribute.level === "root") {
        throw badInput(`${slug} cannot be selected.`);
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
    const named = namesSql(bind, selected, `"option".`);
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
  private sortKeys(
    levels: NonNullable<QueryInputValue["sorting"]>["levels"],
    catalog: AttributeCatalog,
  ): SortKey[] {
    return levels.map(({ field, order }) => {
      const attribute = attributeOf(catalog, field);
      if (!attribute.isSortable || attribute.level !== "attribute") {
        throw badInput(`${field} cannot be sorted by.`);
      }

      return { field: attribute, order };
    });
  }

  /** A level's headings, or the page's meanders where there is no level. */
  private statementOf(
    level: GroupLevel | undefined,
    page: Omit<PageInput, "keys">,
    keys: readonly SortKey[],
  ): SqlStatement {
    return level
      ? this.groupingSqlService.compile({ ...page, level })
      : this.sortingSqlService.compile({ ...page, keys });
  }

  /** The query checked against the shared limits. */
  private validated(input: GraphQLData<QueryInput>): QueryInputValue {
    if (input.viewing) {
      throw badInput(
        "Meanderaw keeps no views: send the filtering, grouping, selecting and sorting of the query itself.",
      );
    }
    const parsed = this.querySchema.safeParse(input);

    if (parsed.success) return parsed.data;

    throw badInput(parsed.error.issues.map(({ message }) => message).join(" "));
  }

  // 🌎 Public Methods

  /**
   * The statement for a page of headings or meanders, and what it selects.
   * @throws NOT_FOUND or BAD_USER_INPUT for a bad query.
   */
  public async compile(input: GraphQLData<QueryInput>): Promise<{
    level: GroupLevel | undefined;
    pagination: QueryInputValue["pagination"];
    selected: NamedAttribute[];
    statement: SqlStatement;
  }> {
    const query = this.validated(input);
    const root = query.filtering?.root;
    const attributes = query.selecting?.attributes ?? [];
    const levels = query.sorting?.levels ?? [];
    const catalog = await this.catalogOf(query);
    const { level, opened } = this.groupingSqlService.plan(query, catalog);
    this.meandersCheckService.check(root, catalog);
    const filtered = await this.filteredOf(root, opened, catalog);
    // Checked at every level, though only meanders are sorted and selected.
    const selected = this.selectedOf(attributes, catalog);
    const keys = this.sortKeys(levels, catalog);
    const page = { filtered, ...query.pagination };

    return {
      level,
      pagination: query.pagination,
      selected,
      statement: this.statementOf(level, page, keys),
    };
  }

  /**
   * A page of headings, or of the path's meanders, with totals.
   * @throws as `compile` does.
   */
  public async meanders(
    input: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<MeandersPageEntity>> {
    const { level, pagination, selected, statement } =
      await this.compile(input);

    if (level) {
      const headings = await this.read<HeadingRow>(statement);

      return this.headingsPage(headings, { level, pagination });
    }

    const rows = await this.read<MeanderPageRow>(statement);
    const found = rows.filter((row): row is FoundMeanderRow => row.id !== null);
    const selectionsOf = await this.selectionsOf(
      found.map(({ id }) => id),
      selected,
    );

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
