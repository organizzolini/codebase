import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import {
  BUCKETS,
  MEASURES,
  METRICS,
  OEIS_SEQUENCES,
} from "@codebase/enumerrans-core";
import {
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
  GROUPING_MAXIMUM_LEVELS,
  SELECTING_MAXIMUM_ATTRIBUTES,
  SORTING_MAXIMUM_LEVELS,
} from "@codebase/interface";
import { AnalyticalIngestService } from "@codebase/persistence";

import { LevelsService } from "../levels/levels.service";
import { NumbersMapService } from "../numbers-query/modules/numbers-map/numbers-map.service";
import { ANALYTICAL_QUERY_SETTINGS } from "../requests/requests.constants";

import {
  ATTRIBUTE_DEFINITIONS,
  BUCKETS_SORT,
  TAG_COUNTS_SORT,
  VALUE_SLUGS,
} from "./attributes.constants";

import type {
  EnumerransBucketEntity,
  EnumerransGroupingStepEntity,
} from "./attributes.entities";
import type {
  AttributeDefinition,
  AttributeDefinitions,
  BucketRow,
  TagCountsRow,
} from "./attributes.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves everything a query can name from the constants `enumerrans-core`
 * defines, the source `enumerrans-cli` writes the database from. Only each
 * value's count and each bucket set's buckets read the DuckLake copies.
 */
@Injectable()
export class AttributesService {
  // 🏗 Dependency Injection

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly levelsService: LevelsService,
    private readonly numbersMapService: NumbersMapService,
    private readonly analyticalIngestService: AnalyticalIngestService,
  ) {}

  // 🔐 Private Fields

  /** Each bucket set's buckets, kept until the copies change. */
  private readonly buckets = this.perSnapshot(async () => this.bucketValues());

  /** Each value's numbers, kept until the copies change. */
  private readonly counts = this.perSnapshot(async () => this.tagCounts());

  /** The snapshot read now in flight, shared by everything asked meanwhile. */
  private reading: Promise<string> | undefined;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Each bucket set's headings over every number, as its level has them. */
  private bucketsSql(): string {
    const sets = BUCKETS.map(
      (bucket) =>
        `select '${bucket.slug}' as "set", ${this.numbersMapService.bucketSlugSql(bucket)} as "slug", g."rank", g."count"
from (select ${this.numbersMapService.bucketRankSql(bucket)} as "rank", (count(*))::integer as "count" from enumerrans_analytical.numbers as n group by 1) as g`,
    );

    return `select * from (${sets.join("\nunion all\n")}) as b`;
  }

  /** Each bucket set's values, from one statement over every set. */
  private async bucketValues(): Promise<
    ReadonlyMap<string, EnumerransBucketEntity[]>
  > {
    const rows = await this.analyticalIngestService.query<BucketRow>(
      this.dataSource,
      {
        ...ANALYTICAL_QUERY_SETTINGS,
        sort: BUCKETS_SORT,
        sql: this.bucketsSql(),
      },
    );

    return new Map(
      BUCKETS.map(({ slug }) => {
        const own = rows.filter(({ set }) => set === slug);

        return [
          slug,
          this.levelsService
            .headingsOf(own, slug, [])
            .map(({ filter, name }) => ({
              name,
              slug: filter.slice(slug.length + 1),
            })),
        ];
      }),
    );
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
    this.reading ??= this.analyticalIngestService
      .readSnapshot(this.dataSource)
      .finally(() => {
        this.reading = undefined;
      });

    return this.reading;
  }

  /** Every value's numbers, from one statement. */
  private async tagCounts(): Promise<TagCountsRow> {
    const [counts = {}] =
      await this.analyticalIngestService.query<TagCountsRow>(this.dataSource, {
        ...ANALYTICAL_QUERY_SETTINGS,
        sort: TAG_COUNTS_SORT,
        sql: this.tagCountsSql(),
      });

    return counts;
  }

  /** One row counting the numbers under each value. */
  private tagCountsSql(): string {
    const counts = [...VALUE_SLUGS].map(
      (slug) =>
        `(count(*) filter (where n."${this.numbersMapService.tagColumnOf(slug)}"))::integer as "${slug}"`,
    );

    return `select (count(*))::integer as "total", ${counts.join(", ")}
from enumerrans_analytical.numbers as n`;
  }

  // 🌎 Public Methods

  /** Each step with its bucket set's values that hold numbers. */
  public async bucketed(
    steps: AttributeDefinition["groupingSteps"],
  ): Promise<GraphQLData<EnumerransGroupingStepEntity>[] | null> {
    if (steps === null) return null;

    const buckets = await this.buckets();

    return steps.map((step) => ({
      ...step,
      buckets: buckets.get(step.slug) ?? [],
    }));
  }

  /** How many numbers hold a value; null for a root or an attribute. */
  public async countOf(slug: string): Promise<null | number> {
    if (!VALUE_SLUGS.has(slug)) return null;

    const counts = await this.counts();

    return counts[slug] ?? 0;
  }

  /** Every attribute and limit, from the constants alone. */
  public findAll(): AttributeDefinitions {
    return {
      attributes: [...ATTRIBUTE_DEFINITIONS],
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

  /** Whether menus grey a value out: the constants say so, or it holds nothing. */
  public async isDisabled(slug: string): Promise<boolean> {
    if (!VALUE_SLUGS.has(slug)) return false;

    return (
      !this.numbersMapService.isEnabled(slug) ||
      (await this.countOf(slug)) === 0
    );
  }
}
