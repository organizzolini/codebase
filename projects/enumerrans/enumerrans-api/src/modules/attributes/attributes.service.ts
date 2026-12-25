import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import {
  BUCKETS,
  childrenOf,
  FIELDS,
  isBelow,
  MEASURES,
  METRICS,
  OEIS_SEQUENCES,
  TAGS,
} from "@codebase/enumerrans-core";
import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
  GROUPING_MAXIMUM_LEVELS,
  QueryStrip,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_LEVELS,
} from "@codebase/interface";
import { queryAnalytical, readAnalyticalSnapshot } from "@codebase/persistence";

import { headingsOf } from "../levels/levels.utilities";
import { ViewsService } from "../requests/modules/views/views.service";
import { ANALYTICAL_QUERY_SETTINGS } from "../requests/requests.constants";
import { fieldOf } from "../requests/requests.utilities";

import {
  BUCKETS_SORT,
  BUCKETS_SQL,
  TAG_COUNTS_SORT,
  TAG_COUNTS_SQL,
} from "./attributes.constants";

import type {
  CatalogEntity,
  CatalogTagEntity,
  EnumerransAttributeEntity,
  EnumerransAttributesEntity,
  EnumerransBucketEntity,
} from "./attributes.entities";
import type {
  BucketRow,
  CountedRows,
  TagAttribute,
  TagCountsRow,
} from "./attributes.types";
import type { CatalogAttribute, GraphQLData } from "@codebase/interface";

/**
 * Serves everything a query can name from the constants `enumerrans-core`
 * defines, the source `enumerrans-cli` writes the database from. `attributes`
 * adds each tag's count and each bucket set's buckets, kept until the DuckLake
 * copies change.
 */
@Injectable()
export class AttributesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly viewsService: ViewsService,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  // 🔐 Private Fields

  /** The one answer kept, and the snapshot read before it. */
  private latest:
    | undefined
    | {
        answer: Promise<GraphQLData<EnumerransAttributesEntity>>;
        snapshot: string;
      };

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One catalog attribute, with what its tag, field or bucket set adds. */
  private attribute(
    attribute: GraphQLData<CatalogAttribute>,
    catalog: GraphQLData<CatalogEntity>,
    { buckets, counts }: CountedRows,
  ): GraphQLData<EnumerransAttributeEntity> {
    const tag = catalog.tags.find(({ slug }) => slug === attribute.slug);
    const shared = {
      ...attribute,
      isFilterRequired: false,
      isGroupDefault: false,
      isSelectedDefault: false,
      isSortedDefault: false,
    };

    return tag === undefined
      ? {
          ...shared,
          ...this.untagged(attribute.slug, catalog),
          buckets: buckets.get(attribute.slug) ?? null,
        }
      : { ...shared, ...this.tagged(tag, counts[tag.slug] ?? 0) };
  }

  /** Each bucket set's values, from one statement over every set. */
  private async bucketValues(): Promise<
    ReadonlyMap<string, EnumerransBucketEntity[]>
  > {
    const rows = await queryAnalytical<BucketRow>(this.dataSource, {
      ...ANALYTICAL_QUERY_SETTINGS,
      sort: BUCKETS_SORT,
      sql: BUCKETS_SQL,
    });

    return new Map(
      BUCKETS.map(({ slug }) => {
        const own = rows.filter(({ set }) => set === slug);

        return [
          slug,
          headingsOf(own, slug, []).map(({ filter, name }) => ({
            name,
            slug: filter.slice(slug.length + 1),
          })),
        ];
      }),
    );
  }

  /** Every attribute as the copies hold it now. */
  private async build(): Promise<GraphQLData<EnumerransAttributesEntity>> {
    const [counts = {}] = await queryAnalytical<TagCountsRow>(this.dataSource, {
      ...ANALYTICAL_QUERY_SETTINGS,
      sort: TAG_COUNTS_SORT,
      sql: TAG_COUNTS_SQL,
    });
    const buckets = await this.bucketValues();
    const catalog = this.catalog();
    const { limits, measures, metrics, oeis, views } = catalog;

    return {
      attributes: catalog.attributes.map((attribute) =>
        this.attribute(attribute, catalog, { buckets, counts }),
      ),
      limits,
      measures,
      metrics,
      oeis,
      views,
    };
  }

  /**
   * One attribute per tag, bucket set and field, each offering only the strips
   * the statements answer.
   */
  private catalogAttributes(): GraphQLData<CatalogAttribute>[] {
    return [
      ...this.tagAttributes(),
      ...BUCKETS.map(({ name, note, slug }) => ({
        isDiscrete: true,
        isNumeric: false,
        name,
        note,
        operators: [ConditionOperator.IS],
        slug,
        strips: [QueryStrip.FILTER, QueryStrip.GROUP],
      })),
      ...FIELDS.map(({ name, note, slug }) => ({
        isDiscrete: false,
        isNumeric: true,
        name,
        note,
        operators: [ConditionOperator.BETWEEN],
        slug,
        strips: [QueryStrip.FILTER, QueryStrip.SELECT, QueryStrip.SORT],
      })),
    ];
  }

  /** Drops a failed build, unless a newer one has replaced it. */
  private forget(
    answer: Promise<GraphQLData<EnumerransAttributesEntity>>,
  ): void {
    if (this.latest?.answer === answer) this.latest = undefined;
  }

  /** The branches that group and the bucket sets, with the sequences they cite. */
  private groups(): GraphQLData<CatalogEntity>["groups"] {
    return [
      ...TAGS.filter(({ isGroupable }) => isGroupable).map(
        ({ oeis, slug }) => ({
          oeis: [...oeis],
          slug,
        }),
      ),
      ...BUCKETS.map(({ field, slug }) => ({
        oeis: [...fieldOf(field).oeis],
        slug,
      })),
    ];
  }

  /**
   * A filter picks filterable tags below a branch, or `other` of a filterable
   * branch, so a tag with no children takes no condition.
   */
  private tagAttributes(): GraphQLData<CatalogAttribute>[] {
    return TAGS.map((tag) => {
      const isBranch = childrenOf(tag.slug).length > 0;
      const canPick =
        isBranch &&
        (tag.isFilterable ||
          TAGS.some(
            ({ isFilterable, slug }) => isFilterable && isBelow(slug, tag.slug),
          ));

      return {
        isDiscrete: isBranch,
        isNumeric: false,
        name: tag.name,
        note: tag.note,
        operators: canPick ? [ConditionOperator.IS] : [],
        slug: tag.slug,
        strips: [
          ...(canPick ? [QueryStrip.FILTER] : []),
          ...(tag.isGroupable ? [QueryStrip.GROUP] : []),
          ...(tag.isSelectable ? [QueryStrip.SELECT] : []),
          ...(tag.isSortable ? [QueryStrip.SORT] : []),
        ],
      };
    });
  }

  /** A tag's place in the graph, its count, and what it cites. */
  private tagged(
    tag: GraphQLData<CatalogTagEntity>,
    count: number,
  ): TagAttribute {
    const [parent = null, ...furtherParents] = tag.parents;

    return {
      buckets: null,
      count,
      furtherParents,
      isDisabled: tag.isDisabled || count === 0,
      isFilterable: tag.isFilterable,
      isTag: true,
      oeis: tag.oeis,
      parent,
    };
  }

  /** A field or bucket set: uncounted, under nothing. */
  private untagged(
    slug: string,
    { fields, groups }: GraphQLData<CatalogEntity>,
  ): TagAttribute {
    const cited = [...fields, ...groups].find((found) => found.slug === slug);

    return {
      buckets: null,
      count: null,
      furtherParents: [],
      isDisabled: false,
      isFilterable: false,
      isTag: false,
      oeis: cited?.oeis ?? [],
      parent: null,
    };
  }

  // 🌎 Public Methods

  /** Every attribute, group, tag, field, measure, metric, OEIS sequence and view. */
  public catalog(): GraphQLData<CatalogEntity> {
    return {
      attributes: this.catalogAttributes(),
      fields: FIELDS.map(({ name, note, oeis, slug }) => ({
        name,
        note,
        oeis: [...oeis],
        slug,
      })),
      groups: this.groups(),
      limits: {
        filterNodes: FILTER_MAXIMUM_NODES,
        groupingFilters: GROUPING_MAXIMUM_FILTERS,
        groupingLevels: GROUPING_MAXIMUM_LEVELS,
        selectingAttributes: SELECTING_MAXIMUM_ATTRIBUTES,
        sortingLevels: SORTING_MAXIMUM_LEVELS,
      },
      measures: MEASURES.map(({ icon, name, note, rank, slug, unit }) => ({
        icon,
        name,
        note,
        rank,
        slug,
        unit,
      })),
      metrics: METRICS.map(({ icon, name, note, rank, slug, unit }) => ({
        icon,
        name,
        note,
        rank,
        slug,
        unit,
      })),
      oeis: OEIS_SEQUENCES.map(({ id, name, note, rank }) => ({
        id,
        name,
        note,
        rank,
      })),
      tags: TAGS.map(({ oeis, parents, ...tag }) => ({
        isDisabled: tag.isDisabled,
        isFilterable: tag.isFilterable,
        isGroupable: tag.isGroupable,
        isSelectable: tag.isSelectable,
        isSortable: tag.isSortable,
        name: tag.name,
        note: tag.note,
        oeis: [...oeis],
        parents: [...parents],
        slug: tag.slug,
      })),
      views: this.viewsService.list(),
    };
  }

  /** Every attribute and limit, rebuilt once the copies change. */
  public async findAll(): Promise<GraphQLData<EnumerransAttributesEntity>> {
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
