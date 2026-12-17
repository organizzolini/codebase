import { Injectable } from "@nestjs/common";

import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import {
  ALL_TAGS_FIELD,
  DEFAULT_GROUP_LABEL,
  NO_GROUP_RANK,
  TAG_PREFIX,
} from "../../grouping.constants";
import { GroupingPeriodsService } from "../grouping-periods/grouping-periods.service";

import type { EventRecord } from "../../../events/events.types";
import type { DateRange } from "../../../filtering/filtering.types";
import type { EventGroupKeyEntity } from "../../event-group-key.entities";
import type {
  EventGroupLevel,
  GroupBucket,
  GroupLabels,
  GroupLevelContext,
  GroupNode,
  GroupScope,
} from "../../grouping.types";

/**
 * Builds the tree of groups the events fall in, a level of nodes at a time.
 */
@Injectable()
export class GroupingTreeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly naturalOrder: NaturalOrderService,
    private readonly periodsService: GroupingPeriodsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Gathers one level's events into a bucket a key, each event once. */
  private collect(
    events: readonly EventRecord[],
    context: GroupLevelContext,
    scope: GroupScope,
  ): GroupBucket[] {
    const buckets = new Map<string, GroupBucket>();
    const lacking: EventRecord[] = [];

    for (const event of events) {
      const keys = this.listKeys(event, context, scope);

      if (keys.length === 0) {
        lacking.push(event);
      }

      for (const groupKey of keys) {
        const bucket = buckets.get(groupKey.key) ?? { events: [], groupKey };

        if (bucket.events.at(-1) !== event) {
          bucket.events.push(event);
        }

        buckets.set(groupKey.key, bucket);
      }
    }

    return lacking.length === 0
      ? [...buckets.values()]
      : [...buckets.values(), { events: lacking, groupKey: null }];
  }

  /** The days a group stands for: its own period cut to its parent's, or its parent's when no period names it. */
  private daysOf(
    field: string,
    key: null | string,
    parentDays: DateRange | undefined,
  ): DateRange | undefined {
    const own = key === null ? null : this.periodsService.toDays(field, key);

    if (own === null) {
      return parentDays;
    }

    if (parentDays === undefined) {
      return own;
    }

    return this.periodsService.intersect(own, parentDays);
  }

  /** A group's heading: its "No ..." name, a tag's label, or a derived key as the web writes it. */
  private labelGroup(
    groupKey: EventGroupKeyEntity | null,
    context: GroupLevelContext,
    named: string,
  ): string {
    if (groupKey === null) {
      return `No ${named}`;
    }

    return groupKey.path === null
      ? context.format(context.level.field, groupKey.key)
      : (groupKey.label ?? groupKey.key);
  }

  /** The keys an event has at a level, kept to those beneath a tag path and reaching the parent's days when given them. */
  private listKeys(
    event: EventRecord,
    context: GroupLevelContext,
    scope: GroupScope,
  ): EventGroupKeyEntity[] {
    const keys: EventGroupKeyEntity[] = [];

    for (const key of event.groups[context.index] ?? []) {
      if (
        (scope.within === undefined ||
          key.path?.startsWith(scope.within) === true) &&
        this.reaches(context.level.field, key.key, scope.days)
      ) {
        keys.push(key);
      }
    }

    return keys;
  }

  /** What a "No ..." group is named after: the level's parent tag, root or field. */
  private nameLevel(context: GroupLevelContext): string {
    const { level, names } = context;

    if (level.field === ALL_TAGS_FIELD) {
      return DEFAULT_GROUP_LABEL;
    }

    return (
      names.get(level.parent ?? "") ??
      names.get(level.field.slice(TAG_PREFIX.length)) ??
      level.field
    );
  }

  /** Whether a During key's days reach the parent's days; any other key does. */
  private reaches(
    field: string,
    key: string,
    parentDays: DateRange | undefined,
  ): boolean {
    if (parentDays === undefined) {
      return true;
    }

    const days = this.periodsService.toDays(field, key);

    return (
      days === null || (days[0] <= parentDays[1] && days[1] >= parentDays[0])
    );
  }

  /** One parent's events split into the groups of a level, in default order. */
  private splitParent(
    parent: GroupNode,
    context: GroupLevelContext,
  ): GroupNode[] {
    const { level } = context;
    const scoped = level.field === ALL_TAGS_FIELD && level.depth !== undefined;

    if (scoped && parent.tagPath === null) {
      return [];
    }

    const within =
      scoped && typeof parent.tagPath === "string"
        ? `${parent.tagPath} / `
        : undefined;
    const buckets = this.collect(parent.events, context, {
      days: parent.days,
      within,
    });

    // A group none of whose events have a tag beneath its own stays whole.
    if (scoped && buckets[0]?.groupKey === null) {
      return [];
    }

    const ordered = buckets
      .map((bucket) => this.toNode(parent, bucket, context))
      .toSorted((left, right) =>
        this.naturalOrder.compareNaturalPaths(left.rank, right.rank),
      );

    parent.children.push(...ordered);
    parent.hasChildren = ordered.length > 0;

    return ordered;
  }

  /** A bucket as a group of the parent, named and ranked by its key. */
  private toNode(
    parent: GroupNode,
    bucket: GroupBucket,
    context: GroupLevelContext,
  ): GroupNode {
    const { events, groupKey } = bucket;
    const key = groupKey?.key ?? null;
    const named =
      context.level.field === ALL_TAGS_FIELD &&
      context.level.depth !== undefined &&
      parent.label !== ""
        ? parent.label
        : this.nameLevel(context);

    const days = this.daysOf(context.level.field, key, parent.days);

    return {
      children: [],
      count: events.length,
      ...(days === undefined ? {} : { days }),
      events,
      hasChildren: false,
      id: `${parent.id}/${String(context.index)}:${key ?? ""}`,
      key,
      label: this.labelGroup(groupKey, context, named),
      level: context.index,
      rank:
        groupKey === null
          ? NO_GROUP_RANK
          : (groupKey.rank ?? groupKey.path ?? groupKey.key),
      tagPath: groupKey?.path ?? null,
    };
  }

  // 🌎 Public Methods

  /**
   * Groups events into a tree, a level each; an event falls in every group it
   * has a key for, and the groups of a level are in their default order. The
   * `labels` name a derived key and a "No ..." group.
   */
  public buildGroupTree(
    events: readonly EventRecord[],
    levels: readonly EventGroupLevel[],
    labels: GroupLabels,
  ): GroupNode[] {
    const roots: GroupNode[] = [];
    // A level at a time rather than by recursion, so the stack stays flat.
    let parents: GroupNode[] = [
      {
        children: roots,
        count: events.length,
        events: [...events],
        hasChildren: false,
        id: "",
        key: null,
        label: "",
        // The sentinel above the top level, which no returned tree holds.
        level: -1,
        rank: "",
      },
    ];

    for (const [index, level] of levels.entries()) {
      const parentTag =
        levels[index - 1]?.field === level.field ? level.parent : undefined;
      const only =
        parentTag === undefined
          ? undefined
          : (labels.keys?.get(parentTag) ?? parentTag);
      const next: GroupNode[] = [];

      for (const parent of parents) {
        if (only === undefined || parent.key === only) {
          next.push(...this.splitParent(parent, { ...labels, index, level }));
        } else {
          next.push(parent);
        }
      }

      parents = next;
    }

    return roots;
  }
}
