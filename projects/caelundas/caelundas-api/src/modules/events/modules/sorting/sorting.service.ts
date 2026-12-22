import { BadRequestException, Injectable } from "@nestjs/common";

import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import {
  NATURAL_COLLATOR,
  PATH_SEPARATOR,
  TAG_ROOT_PREFIX,
} from "../../../tags/tags.constants";
import { TagsService } from "../../../tags/tags.service";

import {
  EVENT_SORT_KEYS,
  NO_PLACE,
  RESERVED_METRIC_SLUGS,
  SORT_KEYS,
  SORT_SIGNS,
  sortLevelSchema,
} from "./sorting.constants";

import type { EventFacetEntity } from "../../../tags/modules/facets/event-facet.entities";
import type { TagIndex } from "../../../tags/tags.types";
import type { CalendarEventEntity } from "../../events.entities";
import type { GroupNode } from "../grouping/grouping.types";
import type {
  EventSortLevelInput,
  SortLevel,
  SortLevelKey,
  TagRanks,
} from "./sorting.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the isSortable flag: it rejects a sort by a tag it keeps out, and
 * orders events and the group tree by the levels of a sort.
 */
@Injectable()
export class SortingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly naturalOrderService: NaturalOrderService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Orders two durations by a direction's sign, an open one last whichever it is and one left out of the selection as none. */
  private compareDurations(
    left: null | number | undefined,
    right: null | number | undefined,
    sign: number,
  ): number {
    if (left === null || right === null) {
      return Number(left === null) - Number(right === null);
    }

    return sign * ((left ?? 0) - (right ?? 0));
  }

  /** How two events order under one level, before its direction. */
  private compareEvents(
    level: SortLevel,
    pair: readonly [
      GraphQLData<CalendarEventEntity>,
      GraphQLData<CalendarEventEntity>,
    ],
    ranks: TagRanks,
  ): number {
    const [left, right] = pair;

    if (level.key === "name") {
      return NATURAL_COLLATOR.compare(left.name ?? "", right.name ?? "");
    }

    if (level.key === "tag") {
      return this.compareTagPlaces(level, pair, ranks);
    }

    return level.key === "end"
      ? this.compareInstants(left.end, right.end, Number.POSITIVE_INFINITY)
      : this.compareInstants(left.start, right.start, Number.NEGATIVE_INFINITY);
  }

  /**
   * Orders two instants where an open edge (null) stands for the infinity it
   * is: an open start before every date, an open end after every date.
   */
  private compareInstants(
    left: Date | null | string,
    right: Date | null | string,
    open: number,
  ): number {
    const leftTime = this.toTime(left, open);
    const rightTime = this.toTime(right, open);

    return leftTime < rightTime ? -1 : leftTime > rightTime ? 1 : 0;
  }

  /** Orders two events by where their tags fall beneath the sort's tag. */
  private compareTagPlaces(
    level: SortLevel,
    pair: readonly [
      GraphQLData<CalendarEventEntity>,
      GraphQLData<CalendarEventEntity>,
    ],
    ranks: TagRanks,
  ): number {
    const [left, right] = pair;
    const prefix = ranks.prefixes.get(level.tag ?? "");

    return (
      this.placeTags(left.tags, prefix, ranks) -
      this.placeTags(right.tags, prefix, ranks)
    );
  }

  /** A group's number for a key: its count, start or end, or total duration. */
  private measureGroup(key: SortLevel["key"], node: GroupNode): number {
    const first = node.events[0];
    const start = (): number =>
      first === undefined
        ? 0
        : this.toTime(first.start, Number.NEGATIVE_INFINITY);
    const measures: Partial<Record<SortLevel["key"], () => number>> = {
      count: () => node.count,
      duration: () =>
        node.events.reduce(
          (sum, event) => sum + (event.durationMinutes ?? 0),
          0,
        ),
      end: () =>
        node.events.reduce(
          (least, event) =>
            Math.min(least, this.toTime(event.end, Number.POSITIVE_INFINITY)),
          first === undefined
            ? 0
            : this.toTime(first.end, Number.POSITIVE_INFINITY),
        ),
      start,
    };

    return measures[key]?.() ?? 0;
  }

  /** Where a group falls by a tag: the lowest place of any tag its events carry beneath it. */
  private placeGroup(
    node: GroupNode,
    prefix: string | undefined,
    ranks: TagRanks,
  ): number {
    return this.placeTags(
      node.events.flatMap((event) => event.tags),
      prefix,
      ranks,
    );
  }

  /** Where tags fall by a sort's tag: the lowest place of any beneath it, or past every one, so untagged ones come last ascending and first descending. */
  private placeTags(
    tags: readonly GraphQLData<CalendarEventEntity>["tags"][number][],
    prefix: string | undefined,
    ranks: TagRanks,
  ): number {
    let lowest = NO_PLACE;

    for (const tag of tags) {
      if (prefix !== undefined && tag.path.startsWith(prefix)) {
        lowest = Math.min(lowest, ranks.ranks.get(tag.id) ?? NO_PLACE);
      }
    }

    return lowest;
  }

  /** A tag sort's key: the tag's order, or with no tag the groups' own tag order. */
  private readTagKey(tag: null | string | undefined): SortLevelKey {
    return tag === undefined || tag === null ? "order" : "tag";
  }

  /** An instant's time, or the given infinity for an open edge. */
  private toTime(value: Date | null | string, open: number): number {
    return value === null ? open : new Date(value).getTime();
  }

  // 🌎 Public Methods

  /**
   * How two groups order under one sort level.
   */
  public compareGroup(
    level: SortLevel,
    pair: readonly [GroupNode, GroupNode],
    ranks: TagRanks,
  ): number {
    const [left, right] = pair;
    const sign = SORT_SIGNS[level.direction];

    if (level.key === "name") {
      return (
        sign *
        this.naturalOrderService.compareNaturalPaths(left.label, right.label)
      );
    }

    if (level.key === "order") {
      return (
        sign *
        this.naturalOrderService.compareNaturalPaths(left.rank, right.rank)
      );
    }

    if (level.key === "tag") {
      const prefix = ranks.prefixes.get(level.tag ?? "");

      return (
        sign *
        (this.placeGroup(left, prefix, ranks) -
          this.placeGroup(right, prefix, ranks))
      );
    }

    const leftMeasure = this.measureGroup(level.key, left);
    const rightMeasure = this.measureGroup(level.key, right);

    // Two open edges are the same infinity, whose difference is not a number.
    return leftMeasure === rightMeasure
      ? 0
      : sign * (leftMeasure - rightMeasure);
  }

  /**
   * The events ordered by the levels that order events, later levels breaking
   * ties; as given when none does, so ties keep the order they came in.
   */
  public orderEvents<Event extends GraphQLData<CalendarEventEntity>>(
    events: readonly Event[],
    levels: readonly SortLevel[],
    ranks: TagRanks,
  ): Event[] {
    const applicable = levels.filter((level) => EVENT_SORT_KEYS.has(level.key));

    if (applicable.length === 0) {
      return [...events];
    }

    return events.toSorted((left, right) => {
      for (const level of applicable) {
        const sign = SORT_SIGNS[level.direction];
        const result =
          level.key === "duration"
            ? this.compareDurations(
                left.durationMinutes,
                right.durationMinutes,
                sign,
              )
            : sign * this.compareEvents(level, [left, right], ranks);

        if (result !== 0) {
          return result;
        }
      }

      return 0;
    });
  }

  /**
   * The tree with every level ordered by the levels, the first first and later
   * ones breaking ties; in its default order when there are none.
   */
  public orderGroups(
    nodes: readonly GroupNode[],
    levels: readonly SortLevel[],
    ranks: TagRanks,
  ): GroupNode[] {
    if (levels.length === 0) {
      return [...nodes];
    }

    const compare = (left: GroupNode, right: GroupNode): number => {
      for (const level of levels) {
        const result = this.compareGroup(level, [left, right], ranks);

        if (result !== 0) {
          return result;
        }
      }

      return 0;
    };
    const sorted = nodes.map((node) => ({ ...node }));
    // A loop rather than recursion keeps the stack flat however deep it goes.
    const pending = [sorted];

    for (let list = pending.pop(); list !== undefined; list = pending.pop()) {
      list.sort(compare);

      for (const node of list) {
        node.children = node.children.map((child) => ({ ...child }));
        pending.push(node.children);
      }
    }

    return sorted;
  }

  /**
   * How tags rank when sorting by a tag: each tag's place in tree order, and
   * the path prefix beneath each root and tag.
   */
  public rank(facets: readonly GraphQLData<EventFacetEntity>[]): TagRanks {
    const prefixes = new Map<string, string>();
    const ranks = new Map<string, number>();
    let rank = 0;

    for (const facet of facets) {
      prefixes.set(facet.id, `${facet.slug}${PATH_SEPARATOR}`);
      prefixes.set(`tag:${facet.id}`, `${facet.slug}${PATH_SEPARATOR}`);

      for (const value of facet.values) {
        ranks.set(value.id, rank);
        prefixes.set(
          value.id,
          `${facet.slug}${PATH_SEPARATOR}${value.path}${PATH_SEPARATOR}`,
        );
        rank += 1;
      }
    }

    return { prefixes, ranks };
  }

  /**
   * The levels a query was given, checked: a key the sort lacks or a tag the
   * isSortable flag keeps out is a bad request. Reads the flags only when a
   * level names a tag.
   */
  public sanitize(
    levels: null | readonly EventSortLevelInput[] | undefined,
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
