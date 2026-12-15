import { BadRequestException, Injectable } from "@nestjs/common";

import { EventsService } from "../events/events.service";
import { EventsReadService } from "../events/modules/events-read/events-read.service";
import { PagingService } from "../events/modules/paging/paging.service";
import { SelectingService } from "../events/modules/selecting/selecting.service";
import { MAXIMUM_GROUP_LEVELS } from "../grouping/grouping.constants";
import { GroupingService } from "../grouping/grouping.service";
import { MetricsService } from "../metrics/metrics.service";

import {
  DEFAULT_GROUP_DEPTH,
  MAXIMUM_GROUP_PARENTS,
} from "./group-pages.constants";
import { GroupPagesMetricsService } from "./modules/group-pages-metrics/group-pages-metrics.service";
import { GroupingExtrasService } from "./modules/grouping-extras/grouping-extras.service";

import type { SanitizedRead } from "../events/events.types";
import type { GroupNode } from "../grouping/grouping.types";
import type { MetricGroupEntity } from "../metrics/modules/results/metric-group.entities";
import type {
  EventGroupPageNodeEntity,
  EventGroupPageNumberedEntity,
} from "./group-pages.entities";
import type { EventGroupPagesArguments } from "./group-pages.inputs";
import type { GroupPagesContext } from "./group-pages.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Builds the pages of one level of the group tree at a time: the groups
 * beneath each parent asked for, each opened to the depth asked for with its
 * next level, or its events when it is the last, and the counts asked for.
 */
@Injectable()
export class GroupPagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsReadService: EventsReadService,
    private readonly eventsService: EventsService,
    private readonly groupingExtrasService: GroupingExtrasService,
    private readonly groupingService: GroupingService,
    private readonly metricsService: MetricsService,
    private readonly groupPagesMetricsService: GroupPagesMetricsService,
    private readonly pagingService: PagingService,
    private readonly selectingService: SelectingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * What a group holds when it is opened: its next level, or its first page of
   * events when it has no children.
   */
  private contents(
    node: GroupNode,
    context: GroupPagesContext,
    depth: number,
  ): Pick<GraphQLData<EventGroupPageNodeEntity>, "childPage" | "eventPage"> {
    if (node.hasChildren) {
      return {
        childPage: this.page(node.children, context, {
          depth: depth + 1,
          parent: node.id,
          place: 1,
        }),
      };
    }

    const cut = this.pagingService.cut(node.events, {
      limit: context.page.limit,
      page: 1,
    });

    return {
      eventPage: {
        groups: [],
        nodes: this.selectingService.apply(cut.rows, context.selection),
        pageInfo: { count: cut.count, limit: cut.limit, page: cut.page },
        totalCount: cut.total,
      },
    };
  }

  /**
   * The depth a query asks for: from 1 to the most levels a grouping nests.
   */
  private depth(requested: null | number | undefined): number {
    const depth = requested ?? DEFAULT_GROUP_DEPTH;

    if (!Number.isInteger(depth) || depth < 1 || depth > MAXIMUM_GROUP_LEVELS) {
      throw new BadRequestException(
        `The depth counts the levels to open beneath each parent, from 1 to ${String(MAXIMUM_GROUP_LEVELS)}.`,
      );
    }

    return depth;
  }

  /**
   * Whether the query asks for metric values.
   */
  private hasMetrics(query: GraphQLData<EventGroupPagesArguments>): boolean {
    return (query.extras?.metrics ?? []).length > 0;
  }

  /**
   * The group tree the events make, joined with the groups the metrics measure over it.
   */
  private async loadGroups(
    query: GraphQLData<EventGroupPagesArguments>,
  ): Promise<{
    groups: GroupNode[];
    measuredGroups: GraphQLData<MetricGroupEntity>[];
    read: SanitizedRead;
  }> {
    const [read, measuredGroups] = await Promise.all([
      this.eventsReadService.readSanitized(query, { groupsRequired: true }),
      this.measuredGroups(query),
    ]);

    return {
      groups: this.groupPagesMetricsService.joinMetricGroups(
        read.ordered.groups,
        measuredGroups,
      ),
      measuredGroups,
      read,
    };
  }

  /**
   * The groups the metrics query measures over the same filter and grouping, none when no metrics are asked for.
   */
  private async measuredGroups(
    query: GraphQLData<EventGroupPagesArguments>,
  ): Promise<GraphQLData<MetricGroupEntity>[]> {
    const metrics = query.extras?.metrics ?? [];

    if (metrics.length === 0) {
      return [];
    }

    const measured = await this.metricsService.toQuery({
      compareToPrevious: query.extras?.compareToPrevious ?? null,
      filter: query.filter ?? null,
      grouping: query.grouping?.levels ?? null,
      metrics,
      tagRoot: query.extras?.tagRoot ?? null,
    });
    // A page reads its own level, so no group of the tree is cut off.
    const { groups } = await this.metricsService.findMetrics({
      ...measured,
      uncapped: true,
    });

    return groups;
  }

  /**
   * One group as a page shows it: closed, with the counts asked for, and
   * opened when the depth reaches it.
   */
  private node(
    node: GroupNode,
    context: GroupPagesContext,
    depth: number,
  ): GraphQLData<EventGroupPageNodeEntity> {
    return {
      children: [],
      count: node.count,
      hasChildren: node.hasChildren,
      id: node.id,
      key: node.key,
      label: node.label,
      level: node.level,
      ...(context.columns.length > 0 && {
        columnCounts: this.groupingExtrasService.countColumns(
          node,
          context.columns,
          { index: context.index, timeZone: context.timeZone },
        ),
      }),
      ...(context.days && {
        dayCounts: this.groupingExtrasService.countDays(node),
      }),
      ...(context.metricGroups !== null &&
        this.valuesAndPreviews(node, context.metricGroups)),
      ...(depth < context.depth && this.contents(node, context, depth)),
    };
  }

  /**
   * One page of the groups of one level, each opened as far as the depth goes.
   */
  private page(
    nodes: readonly GroupNode[],
    context: GroupPagesContext,
    where: Readonly<{ depth: number; parent: null | string; place: number }>,
  ): GraphQLData<EventGroupPageNumberedEntity> {
    const cut = this.pagingService.cut(nodes, {
      limit: context.page.limit,
      page: where.place,
    });

    return {
      nodes: cut.rows.map((node) => this.node(node, context, where.depth)),
      pageInfo: { count: cut.count, limit: cut.limit, page: cut.page },
      parent: where.parent,
      totalCount: cut.total,
    };
  }

  /**
   * The parents a query names: at most the most one query may.
   */
  private parents(requested: null | readonly string[] | undefined): string[] {
    const parents = [...(requested ?? [])];

    if (parents.length > MAXIMUM_GROUP_PARENTS) {
      throw new BadRequestException(
        `A query names at most ${String(MAXIMUM_GROUP_PARENTS)} parents.`,
      );
    }

    return parents;
  }

  /**
   * The zone the column counts write times in: the dataset's, when counts are asked for.
   */
  private async timeZone(columns: readonly string[]): Promise<string> {
    if (columns.length === 0) {
      return "UTC";
    }

    const dataset = await this.eventsService.describeDataset();

    return dataset?.timezone ?? "UTC";
  }

  /**
   * What building the query's pages reads, the same at every level.
   */
  private async toContext(
    query: GraphQLData<EventGroupPagesArguments>,
    loaded: Readonly<{
      depth: number;
      measuredGroups: readonly GraphQLData<MetricGroupEntity>[];
      read: SanitizedRead;
    }>,
  ): Promise<GroupPagesContext> {
    const { depth, measuredGroups, read } = loaded;
    const columns = query.extras?.columns ?? [];

    return {
      columns,
      days: query.extras?.days === true,
      depth,
      index: read.index,
      metricGroups: this.hasMetrics(query)
        ? this.groupPagesMetricsService.valuesById(measuredGroups)
        : null,
      page: read.page,
      selection: read.selection,
      timeZone: await this.timeZone(columns),
    };
  }

  /**
   * The values of a group and its child-tag previews, as the metrics query measured them; null for a group it has no entry for.
   */
  private valuesAndPreviews(
    node: GroupNode,
    groups: NonNullable<GroupPagesContext["metricGroups"]>,
  ): Pick<GraphQLData<EventGroupPageNodeEntity>, "previews" | "values"> {
    const group = groups.get(node.id);

    return {
      previews: group?.children.filter(({ isPreview }) => isPreview) ?? null,
      values: group?.values ?? null,
    };
  }

  // 🌎 Public Methods

  /**
   * One page of groups for each parent asked for, or the top level when none
   * is.
   */
  public async read(
    query: GraphQLData<EventGroupPagesArguments>,
  ): Promise<GraphQLData<EventGroupPageNumberedEntity>[]> {
    const depth = this.depth(query.depth);
    const parents = this.parents(query.parents);
    const { groups, measuredGroups, read } = await this.loadGroups(query);
    const context = await this.toContext(query, {
      depth,
      measuredGroups,
      read,
    });

    return this.groupingService.level(groups, { depth, parents }).map((level) =>
      this.page(level.nodes, context, {
        depth: 1,
        parent: level.parent,
        place: read.page.page,
      }),
    );
  }
}
