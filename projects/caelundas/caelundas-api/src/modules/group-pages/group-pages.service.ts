import { BadRequestException, Injectable } from "@nestjs/common";

import { EventsService } from "../events/events.service";
import { FilteringReadService } from "../filtering/modules/read/filtering-read.service";
import { GroupingService } from "../grouping/grouping.service";
import { GroupingExtrasService } from "../grouping/modules/extras/grouping-extras.service";
import { GroupableService } from "../grouping/modules/groupable/groupable.service";
import { PagingService } from "../paging/paging.service";
import { SelectingService } from "../selecting/selecting.service";
import { SortingService } from "../sorting/sorting.service";
import { TagsService } from "../tags/tags.service";

import { DEFAULT_GROUP_DEPTH } from "./group-pages.constants";

import type { GroupNode } from "../grouping/grouping.types";
import type { Page } from "../paging/paging.types";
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
    private readonly eventsService: EventsService,
    private readonly filteringReadService: FilteringReadService,
    private readonly groupableService: GroupableService,
    private readonly groupingExtrasService: GroupingExtrasService,
    private readonly groupingService: GroupingService,
    private readonly pagingService: PagingService,
    private readonly selectingService: SelectingService,
    private readonly sortingService: SortingService,
    private readonly tagsService: TagsService,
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

    const cut = this.pagingService.cut(node.events, context.page);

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
   * The depth a query asks for: at least 1.
   */
  private depth(requested: null | number | undefined): number {
    const depth = requested ?? DEFAULT_GROUP_DEPTH;

    if (!Number.isInteger(depth) || depth < 1) {
      throw new BadRequestException(
        "The depth starts at 1: it counts the levels to open beneath each parent.",
      );
    }

    return depth;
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
   * The zone the column counts write times in: the dataset's, when counts are asked for.
   */
  private async timeZone(columns: readonly string[]): Promise<string> {
    if (columns.length === 0) {
      return "UTC";
    }

    const dataset = await this.eventsService.describeDataset();

    return dataset?.timezone ?? "UTC";
  }

  // 🌎 Public Methods

  /**
   * One page of groups for each parent asked for, or for the top level when
   * none is, built the way the eventPage query builds its tree.
   */
  public async read(
    query: GraphQLData<EventGroupPagesArguments>,
  ): Promise<GraphQLData<EventGroupPageNumberedEntity>[]> {
    const depth = this.depth(query.depth);
    const index = await this.tagsService.index();
    const sort = this.sortingService.sanitize(query.sort, index);
    const selection = this.selectingService.sanitize(query.select, index);
    const { dates, filter } = this.filteringReadService.read(query, index, {
      required: true,
    });
    const cleanGrouping = this.groupableService.sanitize(
      index,
      query.grouping?.levels,
      query.grouping?.colorBy,
    );
    const page: Page = this.pagingService.sanitize(query.page);
    const found = await this.eventsService.findEvents({ dates }, filter, {
      grouping: this.groupingService.parse(cleanGrouping),
      index,
    });
    const tree = this.eventsService.orderGroups(
      sort.length === 0
        ? found
        : this.eventsService.orderEvents(found, sort, index),
      sort,
      {
        grouping: this.groupingService.parse({ levels: cleanGrouping.levels }),
        index,
      },
    );
    const columns = query.extras?.columns ?? [];
    const context: GroupPagesContext = {
      columns,
      days: query.extras?.days === true,
      depth,
      index,
      page,
      selection,
      timeZone: await this.timeZone(columns),
    };

    return this.groupingService
      .level(tree, { depth, parents: query.parents ?? [] })
      .map((level) =>
        this.page(level.nodes, context, {
          depth: 1,
          parent: level.parent,
          place: page.page,
        }),
      );
  }
}
