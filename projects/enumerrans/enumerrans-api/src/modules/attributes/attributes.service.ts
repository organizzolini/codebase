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
import { ANALYTICAL_QUERY_SETTINGS } from "../requests/requests.constants";
import { fieldOf } from "../requests/requests.utilities";

import {
  BUCKETS_SORT,
  BUCKETS_SQL,
  TAG_COUNTS_SORT,
  TAG_COUNTS_SQL,
} from "./attributes.constants";

import type { EnumerransBucketEntity } from "./attributes.entities";
import type {
  AttributeDefinition,
  AttributeDefinitions,
  BucketRow,
  TagAttribute,
  TagCountsRow,
} from "./attributes.types";
import type { CatalogAttribute, GraphQLData } from "@codebase/interface";

/**
 * Serves everything a query can name from the constants `enumerrans-core`
 * defines, the source `enumerrans-cli` writes the database from. Only each
 * tag's count and each bucket set's buckets read the DuckLake copies.
 */
@Injectable()
export class AttributesService {
  // 🏗 Dependency Injection

  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  /** Each bucket set's buckets, kept until the copies change. */
  private readonly buckets = this.perSnapshot(async () => this.bucketValues());

  /** Each tag's numbers, kept until the copies change. */
  private readonly counts = this.perSnapshot(async () => this.tagCounts());

  /** The snapshot read now in flight, shared by everything asked meanwhile. */
  private reading: Promise<string> | undefined;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One attribute, with what its tag, field or bucket set adds. */
  private attribute(
    attribute: GraphQLData<CatalogAttribute>,
  ): AttributeDefinition {
    const tag = TAGS.find(({ slug }) => slug === attribute.slug);

    return {
      ...attribute,
      ...(tag === undefined ? this.untagged(attribute.slug) : this.tagged(tag)),
      isFilteringRequired: false,
      isGroupingDefault: false,
      isSelectingDefault: false,
      isSortingDefault: false,
    };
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

  /**
   * One attribute per tag, bucket set and field, each offering only the strips
   * the statements answer.
   */
  private definitions(): GraphQLData<CatalogAttribute>[] {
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

  /**
   * Builds once per snapshot, shared by callers that arrive together. A failed
   * build is dropped.
   */
  private perSnapshot<Value>(
    build: () => Promise<Value>,
  ): () => Promise<Value> {
    let latest: undefined | { answer: Promise<Value>; snapshot: string };

    return async () => {
      // Read before the rows: a refresh in between only costs another build.
      const snapshot = await this.snapshot();

      // Nothing awaits between these lines, so callers arriving together share a build.
      if (latest?.snapshot !== snapshot) {
        const answer = build();

        latest = { answer, snapshot };
        // Once per build, not per caller: the first would clear it under the rest.
        answer.catch(() => {
          if (latest?.answer === answer) latest = undefined;
        });
      }

      return latest.answer;
    };
  }

  /** The snapshot the copies are at, read once however many ask together. */
  private async snapshot(): Promise<string> {
    this.reading ??= readAnalyticalSnapshot(this.dataSource).finally(() => {
      this.reading = undefined;
    });

    return this.reading;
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

  /** Every tag's numbers, from one statement. */
  private async tagCounts(): Promise<TagCountsRow> {
    const [counts = {}] = await queryAnalytical<TagCountsRow>(this.dataSource, {
      ...ANALYTICAL_QUERY_SETTINGS,
      sort: TAG_COUNTS_SORT,
      sql: TAG_COUNTS_SQL,
    });

    return counts;
  }

  /** A tag's place in the graph, and what it cites. */
  private tagged(tag: (typeof TAGS)[number]): TagAttribute {
    const [parent = null, ...furtherParents] = tag.parents;

    return {
      furtherParents,
      isFilterable: tag.isFilterable,
      isTag: true,
      oeis: [...tag.oeis],
      parent,
    };
  }

  /** A field or bucket set, citing its field's sequences, under nothing. */
  private untagged(slug: string): TagAttribute {
    const bucket = BUCKETS.find((candidate) => candidate.slug === slug);

    return {
      furtherParents: [],
      isFilterable: false,
      isTag: false,
      oeis: [...fieldOf(bucket?.field ?? slug).oeis],
      parent: null,
    };
  }

  // 🌎 Public Methods

  /** A bucket set's values that hold numbers; null for a tag or a field. */
  public async bucketsOf(
    slug: string,
  ): Promise<EnumerransBucketEntity[] | null> {
    if (!BUCKETS.some((bucket) => bucket.slug === slug)) return null;

    const buckets = await this.buckets();

    return buckets.get(slug) ?? [];
  }

  /** How many numbers hold a tag; null for a field or a bucket set. */
  public async countOf(slug: string): Promise<null | number> {
    if (!TAGS.some((tag) => tag.slug === slug)) return null;

    const counts = await this.counts();

    return counts[slug] ?? 0;
  }

  /** Every attribute and limit, from the constants alone. */
  public findAll(): AttributeDefinitions {
    return {
      attributes: this.definitions().map((attribute) =>
        this.attribute(attribute),
      ),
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
    };
  }

  /** Whether menus grey a tag out: the constants say so, or it holds nothing. */
  public async isDisabled(slug: string): Promise<boolean> {
    const tag = TAGS.find((candidate) => candidate.slug === slug);
    if (tag === undefined) return false;

    return tag.isDisabled || (await this.countOf(slug)) === 0;
  }
}
