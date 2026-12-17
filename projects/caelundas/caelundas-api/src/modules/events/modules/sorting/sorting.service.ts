import { BadRequestException, Injectable } from "@nestjs/common";

import { TAG_ROOT_PREFIX } from "../../../tags/tags.constants";
import { TagsService } from "../../../tags/tags.service";

import { SortingOrderService } from "./modules/sorting-order/sorting-order.service";
import {
  RESERVED_METRIC_SLUGS,
  SORT_KEYS,
  sortLevelSchema,
} from "./sorting.constants";

import type { GroupNode } from "../../../grouping/grouping.types";
import type { EventFacetEntity } from "../../../tags/modules/facets/event-facet.entities";
import type { Facet, FacetRow, TagIndex } from "../../../tags/tags.types";
import type {
  CalendarEventEntity,
  EventSortLevelEntity,
} from "../../events.entities";
import type { SortLevel, SortLevelKey, TagRanks } from "./sorting.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the isSortable flag: it offers the tags the Sort strip may order by
 * as sort facets, rejects a sort by a tag it keeps out, and orders events and
 * the groups they fall in.
 */
@Injectable()
export class SortingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly tagsService: TagsService,
    private readonly orderService: SortingOrderService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A tag sort's key: the tag's order, or with no tag the groups' own tag order. */
  private readTagKey(tag: null | string | undefined): SortLevelKey {
    return tag === undefined || tag === null ? "order" : "tag";
  }

  // 🌎 Public Methods

  /**
   * The sort facets: the tag roots the flag offers, with the tags beneath them.
   */
  public facets(rows: readonly FacetRow[]): Facet[] {
    return this.tagsService.offer(rows, "sort");
  }

  /**
   * The events ordered by the levels, ties kept in the order they came in.
   */
  public orderEvents<Event extends GraphQLData<CalendarEventEntity>>(
    events: readonly Event[],
    levels: readonly SortLevel[],
    ranks: TagRanks,
  ): Event[] {
    return this.orderService.orderEvents(events, levels, ranks);
  }

  /**
   * The group tree ordered at every level by the levels.
   */
  public orderGroups(
    nodes: readonly GroupNode[],
    levels: readonly SortLevel[],
    ranks: TagRanks,
  ): GroupNode[] {
    return this.orderService.orderGroups(nodes, levels, ranks);
  }

  /**
   * How tags rank when sorting by a tag, read from the facets.
   */
  public rank(facets: readonly GraphQLData<EventFacetEntity>[]): TagRanks {
    return this.orderService.createTagRanks(facets);
  }

  /**
   * The levels a query was given, checked: a key the sort lacks or a tag the
   * isSortable flag keeps out is a bad request. Reads the flags only when a
   * level names a tag.
   */
  public sanitize(
    levels: null | readonly GraphQLData<EventSortLevelEntity>[] | undefined,
    index: TagIndex,
  ): SortLevel[] {
    const parsed = (levels ?? []).map((level) => {
      const result = sortLevelSchema.safeParse({
        direction: level.sortDirection,
        key: level.sortKey,
        metric: level.metric,
        tag: level.tag,
      });

      if (!result.success) {
        throw new BadRequestException(
          `A sort level orders by one of ${SORT_KEYS.join(", ")}, asc or desc.`,
        );
      }

      const { key, metric, tag } = result.data;
      const reads: SortLevelKey | undefined =
        key === "tag"
          ? this.readTagKey(tag)
          : RESERVED_METRIC_SLUGS.find((slug) => slug === metric);

      if (reads === undefined) {
        throw new BadRequestException(
          `A sort by metric reads only ${RESERVED_METRIC_SLUGS.join(", ")} on events and groups; other metrics are not available yet.`,
        );
      }

      return {
        direction: result.data.direction ?? "asc",
        key: reads,
        tag: key === "tag" ? (tag ?? undefined) : undefined,
      } satisfies SortLevel;
    });

    if (!parsed.some((level) => level.tag !== undefined)) {
      return parsed;
    }

    const blocked = this.tagsService.findBlocked(index, "sort");

    for (const { tag } of parsed) {
      const id =
        tag === undefined
          ? undefined
          : index.idByKey.get(tag.replace(TAG_ROOT_PREFIX, ""));

      if (id !== undefined && blocked.has(id)) {
        throw new BadRequestException(
          `The tag ${tag} cannot be sorted by: its isSortable flag is off.`,
        );
      }
    }

    return parsed;
  }
}
