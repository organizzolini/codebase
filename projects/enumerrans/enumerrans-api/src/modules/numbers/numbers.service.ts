import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { childrenOf, FIELDS, TAGS } from "@codebase/enumerrans-core";
import { metricsSchema, QueryPathsService } from "@codebase/interface";
import { AttributeValueType } from "@codebase/interface/attributes";
import { AnalyticalIngestService } from "@codebase/persistence";

import { ATTRIBUTE_DEFINITIONS } from "../attributes/attributes.constants";
import { LevelsService } from "../levels/levels.service";
import { NumbersQueryService } from "../numbers-query/numbers-query.service";
import { ANALYTICAL_QUERY_SETTINGS } from "../requests/requests.constants";
import { RequestsService } from "../requests/requests.service";

import type { NumbersRow } from "../numbers-query/numbers-query.types";
import type {
  FieldDefinition,
  QueryRequest,
  TagSelection,
} from "../requests/requests.types";
import type {
  NumberFieldEntity,
  NumberRowEntity,
  NumbersPageEntity,
} from "./numbers.entities";
import type { GraphQLData, QueryInput } from "@codebase/interface";

/**
 * Answers a query with its level's headings, through `LevelsService`, or with a
 * page of numbers, whose fields and tags two Postgres queries read.
 */
@Injectable()
export class NumbersService {
  // 🏗 Dependency Injection

  constructor(
    private readonly levelsService: LevelsService,
    private readonly numbersQueryService: NumbersQueryService,
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly queryPathsService: QueryPathsService,
    private readonly requestsService: RequestsService,
    private readonly analyticalIngestService: AnalyticalIngestService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A page of numbers for each path of a request. */
  private async numberPagesOf(
    { pagination, request }: QueryRequest,
    fields?: readonly string[],
    tags?: readonly string[],
  ): Promise<GraphQLData<NumbersPageEntity>[]> {
    const { parameters, sort, sql } =
      await this.numbersQueryService.compileNumbers(request);
    const rows = await this.analyticalIngestService.query<NumbersRow>(
      this.dataSource,
      { ...ANALYTICAL_QUERY_SETTINGS, sort, sql },
      parameters,
    );
    // Once each: a number may be on several paths' pages.
    const values = new Set(
      rows.flatMap(({ id }) => (id === null ? [] : [Number(id)])),
    );
    const read = await this.rowsOf([...values], fields, tags);
    const found = new Map(read.map((row) => [row.value, row]));
    const { paths = [[]] } = request;

    return this.queryPathsService.rowsOf(rows, paths.length).map((own) => ({
      groups: null,
      numbers: own.flatMap(({ id }) => found.get(Number(id)) ?? []),
      pageInfo: {
        ...pagination,
        total: this.numbersQueryService.totalOf(own),
      },
    }));
  }

  /** The values' selected tags; only an opened branch reads the tag tree. */
  private async tagRowsOf(
    values: readonly number[],
    { carried, children }: TagSelection,
  ): Promise<{ slug: string; value: string }[]> {
    if (children.length === 0) {
      return this.dataSource.query(
        `select n.value, t.slug
         from number_tags n
         join tags t on t.id = n.tag_id
         where n.value = any($1::bigint[]) and ($2::text[] is null or t.slug = any($2))
         order by t.slug`,
        [[...values], carried],
      );
    }

    return this.dataSource.query(
      `select distinct n.value, t.slug
       from number_tags n
       join tag_trees r on r.descendant_id = n.tag_id
       join tags t on t.id = r.ancestor_id
       where n.value = any($1::bigint[])
         and ((t.id = n.tag_id and ($2::text[] is null or t.slug = any($2))) or t.slug = any($3::text[]))
       order by t.slug`,
      [[...values], carried, children],
    );
  }

  // 🌎 Public Methods

  /** The fields named, in the catalog's order; all of them when none are named. @throws a NOT_FOUND error for an unknown slug. */
  public fieldsOf(
    slugs: readonly string[] | undefined,
  ): readonly FieldDefinition[] {
    if (slugs === undefined) {
      return FIELDS;
    }

    for (const slug of slugs) {
      if (!FIELDS.some((field) => field.slug === slug)) {
        throw this.requestsService.notFound(slug, "field");
      }
    }

    return FIELDS.filter(({ slug }) => slugs.includes(slug));
  }

  /** The fields of a row, as slug and value. */
  public fieldValuesOf(
    row: Readonly<Record<string, unknown>>,
    fields: readonly FieldDefinition[],
  ): GraphQLData<NumberFieldEntity>[] {
    return fields.map(({ column, slug }) => {
      const value = row[column];

      return { slug, value: value === null ? null : Number(value) };
    });
  }

  /**
   * One statement's page for each of queries alike but for their paths: headings,
   * then numbers.
   * @throws NOT_FOUND or BAD_USER_INPUT for a bad query.
   */
  public async pages(
    inputs: readonly GraphQLData<QueryInput>[],
    metricSlugs: readonly string[] = [],
  ): Promise<GraphQLData<NumbersPageEntity>[]> {
    return this.requestsService.guarded(async () => {
      const metrics = metricsSchema.parse(metricSlugs);
      const query = this.requestsService.toQueryRequest(inputs, metrics);
      const { pagination, request, selecting } = query;
      // Checked at every level, though only numbers are selected.
      const { fields, tags } = this.selectionOf(selecting);
      const { levels = [], paths = [[]] } = request;

      if (levels.length > this.queryPathsService.firstOf(paths).length) {
        const pages = await this.levelsService.pages(query);

        return pages.map(({ groups, items }) => ({
          groups,
          numbers: null,
          pageInfo: { ...pagination, total: items },
        }));
      }

      return this.numberPagesOf(query, fields, tags);
    });
  }

  /**
   * The stored numbers among `values`, in order, with the named fields
   * and tags, or all.
   * @throws NOT_FOUND for an unknown field or tag slug.
   */
  public async rowsOf(
    values: readonly number[],
    fieldSlugs?: readonly string[],
    tagSlugs?: readonly string[],
  ): Promise<GraphQLData<NumberRowEntity>[]> {
    const fields = this.fieldsOf(fieldSlugs);
    const wanted = this.tagsOf(tagSlugs);
    const columns = fields.map(({ column }) => `, "${column}"`).join("");
    const rows = await this.dataSource.query<Record<string, unknown>[]>(
      `select "value"${columns} from numbers where "value" = any($1::bigint[])`,
      [[...values]],
    );
    const tagRows = await this.tagRowsOf(values, wanted);
    const rowsByValue = new Map(rows.map((row) => [Number(row["value"]), row]));

    return values.flatMap((value) => {
      const row = rowsByValue.get(value);

      return row === undefined
        ? []
        : [
            {
              fields: this.fieldValuesOf(row, fields),
              tags: tagRows
                .filter((tag) => Number(tag.value) === value)
                .map(({ slug }) => slug),
              value,
            },
          ];
    });
  }

  /**
   * The selected attributes as field and tag slugs, each joining its kind.
   * @throws NOT_FOUND for an unknown slug, or RangeError for one not selectable.
   */
  public selectionOf(selecting: QueryRequest["selecting"]): {
    fields?: string[];
    tags?: string[];
  } {
    if (selecting === undefined) {
      return {};
    }

    const fields: string[] = [];
    const tags: string[] = [];

    for (const attribute of selecting.attributes) {
      const row = ATTRIBUTE_DEFINITIONS.find(({ slug }) => slug === attribute);

      if (row?.isSelectable !== true) {
        throw this.requestsService.isKnown(attribute)
          ? new RangeError(`${attribute} cannot be selected.`)
          : this.requestsService.notFound(attribute, "selectable attribute");
      }
      const kind = row.valueType === AttributeValueType.NUMBER ? fields : tags;
      kind.push(attribute);
    }

    return { fields, tags };
  }

  /**
   * The named tags a number may carry, or all, and each named branch's children.
   * @throws a NOT_FOUND error for an unlisted slug.
   */
  public tagsOf(slugs: readonly string[] | undefined): TagSelection {
    const named = (slugs ?? []).map((slug) => {
      const tag = TAGS.find((candidate) => candidate.slug === slug);
      if (tag === undefined) throw this.requestsService.notFound(slug, "tag");

      return tag;
    });

    return {
      carried: slugs === undefined ? null : [...slugs],
      children: named
        .filter(({ isSelectable }) => isSelectable)
        .flatMap(({ slug }) => childrenOf(slug)),
    };
  }
}
