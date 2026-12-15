import { Injectable } from "@nestjs/common";

import { TAG_FIELD_PREFIX } from "../../../filtering/modules/predicates/event-filter-fields.constants";
import { NATURAL_COLLATOR } from "../../../tags/tags.constants";

import {
  DURATION_RANKS,
  MAXIMUM_METRIC_GROUPS,
  RANK_SEPARATOR,
} from "./metrics-tree.constants";

import type { CatalogMetric } from "../measures/measures.types";
import type { MetricGroupEntity } from "../results/metric-group.entities";
import type { MetricValueEntity } from "../results/metric-value.entities";
import type { MetricsRow } from "../rows/metrics-rows.types";
import type { MetricsDraft, MetricsTreeSource } from "./metrics-tree.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Builds the tree of metric values over the groups of a grouping, with the whole set at its root.
 */
@Injectable()
export class MetricsTreeService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔏 Private Methods

  /**
   * Hangs each child group beneath its host as a preview; one with no host is left out.
   */
  private collectChildren(
    source: MetricsTreeSource,
    drafts: Map<string, MetricsDraft>,
  ): void {
    for (const row of source.children) {
      const host = drafts.get(row.parentId);

      if (host !== undefined) {
        const level = host.entity.level + 1;
        const id = `${row.parentId}/${String(level)}:${row.key ?? ""}`;
        const draft =
          drafts.get(id) ??
          this.startGroup({ ...row, id }, source, { isPreview: true, level });

        if (row.slot === 0) {
          draft.current = row.values;
        } else {
          draft.previous = row.values;
        }

        drafts.set(id, draft);
      }
    }
  }

  /**
   * Gathers the rows of every level into one group each, with the values of
   * the slots the rows are of.
   */
  private collectGroups(source: MetricsTreeSource): Map<string, MetricsDraft> {
    const drafts = new Map<string, MetricsDraft>();

    for (const [level, rows] of source.rows.entries()) {
      for (const row of rows) {
        const draft =
          drafts.get(row.id) ??
          this.startGroup(row, source, { isPreview: false, level });

        if (row.slot === 0) {
          draft.current = row.values;
        } else {
          draft.previous = row.values;
        }

        drafts.set(row.id, draft);
      }
    }

    return drafts;
  }

  /**
   * Orders two groups by their ranks, the group with no rank last.
   */
  private compareGroups(
    left: GraphQLData<MetricGroupEntity>,
    right: GraphQLData<MetricGroupEntity>,
  ): number {
    if (left.rank === null || right.rank === null) {
      return Number(left.rank === null) - Number(right.rank === null);
    }

    return (
      this.compareRanks(left.rank, right.rank) ||
      NATURAL_COLLATOR.compare(String(left.key), String(right.key))
    );
  }

  /**
   * Orders ranks a name at a time with digits as numbers, parents before children.
   */
  private compareRanks(left: string, right: string): number {
    const rightNames = right.split(RANK_SEPARATOR);

    for (const [index, name] of left.split(RANK_SEPARATOR).entries()) {
      const other = rightNames[index];

      if (other === undefined) {
        return 1;
      }

      const result = NATURAL_COLLATOR.compare(name, other);

      if (result !== 0) {
        return result;
      }
    }

    return left.split(RANK_SEPARATOR).length === rightNames.length ? 0 : -1;
  }

  /**
   * What a metric reads over no events: 0 for a count or a sum, else nothing.
   */
  private emptyValue(metric: CatalogMetric): null | number {
    return metric.zeroIfEmpty ? 0 : null;
  }

  /**
   * Orders the groups and keeps the first of them, as many as a group may have, or all when uncapped.
   */
  private limit(
    groups: GraphQLData<MetricGroupEntity>[],
    uncapped: boolean,
  ): GraphQLData<MetricGroupEntity>[] {
    const ordered = groups.toSorted((left, right) =>
      this.compareGroups(left, right),
    );

    return uncapped ? ordered : ordered.slice(0, MAXIMUM_METRIC_GROUPS);
  }

  /**
   * The name the group with no key at a level is called after.
   */
  private nameLevel(source: MetricsTreeSource, level: number): string {
    const group = source.levels[level];

    if (!group?.field.startsWith(TAG_FIELD_PREFIX)) {
      return group?.field ?? "group";
    }

    const id = group.parent ?? group.field.slice(TAG_FIELD_PREFIX.length);

    return source.names.get(id) ?? "tag";
  }

  /**
   * A group's rank: a tag's own, or a derived value's.
   */
  private rankOf(
    row: MetricsRow,
    source: MetricsTreeSource,
    level: number,
  ): null | string {
    if (row.key === null) {
      return null;
    }

    if (row.path !== null) {
      return row.rank ?? row.path;
    }

    return source.levels[level]?.field === "duration"
      ? (DURATION_RANKS.get(row.key) ?? "-1")
      : row.key;
  }

  /**
   * Starts the group a row describes, its children and values not yet known.
   */
  private startGroup(
    row: MetricsRow,
    source: MetricsTreeSource,
    position: Readonly<{ isPreview: boolean; level: number }>,
  ): MetricsDraft {
    const { isPreview, level } = position;

    const label =
      row.key === null
        ? `No ${this.nameLevel(source, level)}`
        : (row.label ?? row.key);

    return {
      current: undefined,
      entity: {
        children: [],
        id: row.id,
        isPreview,
        key: row.key,
        label,
        level,
        path: row.path,
        rank: this.rankOf(row, source, level),
        values: [],
      },
      parentId: row.parentId,
      previous: undefined,
    };
  }

  // 🌎 Public Methods

  /**
   * Builds the tree of groups from each level's rows, each group in the order
   * of its key beneath the group that holds it.
   */
  public buildMetricTree(
    source: MetricsTreeSource,
  ): GraphQLData<MetricGroupEntity>[] {
    const drafts = this.collectGroups(source);
    const roots: GraphQLData<MetricGroupEntity>[] = [];

    this.collectChildren(source, drafts);

    for (const draft of drafts.values()) {
      draft.entity.values = this.toMetricValues(source.metrics, {
        compare: source.compare,
        current: draft.current,
        previous: draft.previous,
      });
      (drafts.get(draft.parentId)?.entity.children ?? roots).push(draft.entity);
    }

    for (const { entity } of drafts.values()) {
      entity.children = this.limit(entity.children, source.uncapped === true);
    }

    return this.limit(roots, source.uncapped === true);
  }

  /**
   * The metrics in the order asked, over the current and previous rows; a
   * slot with no row reads as no events.
   */
  public toMetricValues(
    metrics: readonly CatalogMetric[],
    slots: Readonly<{
      compare: boolean;
      current: readonly (null | number)[] | undefined;
      previous: readonly (null | number)[] | undefined;
    }>,
  ): GraphQLData<MetricValueEntity>[] {
    const values: GraphQLData<MetricValueEntity>[] = [];
    const { compare, current, previous } = slots;

    for (const [index, metric] of metrics.entries()) {
      const empty = this.emptyValue(metric);
      const before = previous === undefined ? empty : (previous[index] ?? null);

      values.push({
        metric: metric.slug,
        previous: compare ? before : null,
        value: current === undefined ? empty : (current[index] ?? null),
      });
    }

    return values;
  }
}
