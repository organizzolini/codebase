import { Injectable } from "@nestjs/common";

import { NaturalOrderService } from "../../../../../tags/modules/natural-order/natural-order.service";
import { PATH_SEPARATOR } from "../../../../../tags/tags.constants";
import {
  ALL_TAGS_FIELD,
  DURING_FIELD_PREFIX,
  END_FIELD_PREFIX,
  HOURS_PER_HALF_DAY,
  NO_GROUP_RANK,
  OTHER_GROUP_LABEL,
  WEEKDAY_NAMES,
} from "../../grouping.constants";
import { GroupingPeriodsService } from "../grouping-periods/grouping-periods.service";

import type { DateRange } from "../../../../../filtering/filtering.types";
import type { EventRecord } from "../../../../events.types";
import type {
  EventGroupKey,
  EventGroupLevel,
  GroupBucket,
  GroupLevelContext,
  GroupNode,
  GroupScope,
} from "../../grouping.types";

/**
 * Builds the tree of groups the events fall in, a level of nodes at a time,
 * and formats derived time keys into display headings.
 */
@Injectable()
export class GroupingTreeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly naturalOrderService: NaturalOrderService,
    private readonly groupingPeriodsService: GroupingPeriodsService,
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
    const own =
      key === null ? null : this.groupingPeriodsService.toDays(field, key);

    if (own === null) {
      return parentDays;
    }

    if (parentDays === undefined) {
      return own;
    }

    return this.groupingPeriodsService.intersect(own, parentDays);
  }

  /** Formats a calendar date period (`year`, `month`, `week`, or `day`), or null. */
  private formatDatePeriod(period: string, raw: string): null | string {
    if (period === "year" && /^\d{4}$/u.test(raw)) {
      return raw;
    }

    if (period === "month" && /^\d{4}_\d{2}$/u.test(raw)) {
      return this.writeDay(`${raw.replace("_", "-")}-15`, {
        month: "long",
        year: "numeric",
      });
    }

    if (period === "week" && /^\d{4}_\d{2}_\d{2}$/u.test(raw)) {
      return `Week of ${this.writeDay(raw.replaceAll("_", "-"), { day: "numeric", month: "long", year: "numeric" })}`;
    }

    if (period === "day" && /^\d{4}_\d{2}_\d{2}$/u.test(raw)) {
      return this.writeDay(raw.replaceAll("_", "-"), {
        day: "numeric",
        month: "long",
        weekday: "long",
        year: "numeric",
      });
    }

    return null;
  }

  /** Formats a twelve-hour clock label for a two-digit hour value, or null. */
  private formatHour(raw: string): null | string {
    if (!/^\d{2}$/u.test(raw)) {
      return null;
    }

    const hour = Number(raw);

    if (hour > 23) {
      return null;
    }

    const twelveHour = hour % HOURS_PER_HALF_DAY || HOURS_PER_HALF_DAY;

    return `${String(twelveHour)} ${hour < HOURS_PER_HALF_DAY ? "AM" : "PM"}`;
  }

  /** A group's heading: "Other" for no key, a tag's label, or a derived key as the web writes it. */
  private labelGroup(
    groupKey: EventGroupKey | null,
    context: GroupLevelContext,
  ): string {
    if (groupKey === null) {
      return OTHER_GROUP_LABEL;
    }

    return groupKey.path === null
      ? this.formatDerivedKey(context.level.field, groupKey.key)
      : (groupKey.label ?? groupKey.key);
  }

  /** The keys an event has at a level, kept to those beneath a tag path and reaching the parent's days when given them. */
  private listKeys(
    event: EventRecord,
    context: GroupLevelContext,
    scope: GroupScope,
  ): EventGroupKey[] {
    const keys: EventGroupKey[] = [];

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

  /** Whether a During key's days reach the parent's days; any other key does. */
  private reaches(
    field: string,
    key: string,
    parentDays: DateRange | undefined,
  ): boolean {
    if (parentDays === undefined) {
      return true;
    }

    const days = this.groupingPeriodsService.toDays(field, key);

    return (
      days === null || (days[0] <= parentDays[1] && days[1] >= parentDays[0])
    );
  }

  /** Splits a time key into its optional edge prefix, period name and raw value. */
  private splitKey(
    key: string,
  ): null | { edge: string; period: string; raw: string } {
    const edge =
      [DURING_FIELD_PREFIX, END_FIELD_PREFIX].find((candidate) =>
        key.startsWith(candidate),
      ) ?? "";
    const rest = key.slice(edge.length);
    const separator = rest.indexOf("_");

    return separator === -1
      ? null
      : {
          edge,
          period: rest.slice(0, separator),
          raw: rest.slice(separator + 1),
        };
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
        ? `${parent.tagPath}${PATH_SEPARATOR}`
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
        this.naturalOrderService.compareNaturalPaths(left.rank, right.rank),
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
    const days = this.daysOf(context.level.field, key, parent.days);

    return {
      children: [],
      count: events.length,
      ...(days === undefined ? {} : { days }),
      events,
      hasChildren: false,
      id: `${parent.id}/${String(context.index)}:${key ?? ""}`,
      key,
      label: this.labelGroup(groupKey, context),
      level: context.index,
      rank:
        groupKey === null
          ? NO_GROUP_RANK
          : (groupKey.rank ?? groupKey.path ?? groupKey.key),
      tagPath: groupKey?.path ?? null,
    };
  }

  /** Writes a `YYYY-MM-DD` day, read as noon UTC so any zone gives that day. */
  private writeDay(day: string, options: Intl.DateTimeFormatOptions): string {
    return new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
      ...options,
      timeZone: "UTC",
    });
  }

  // 🌎 Public Methods

  /**
   * Groups events into a tree, a level each; an event falls in every group it
   * has a key for, and the groups of a level are in their default order.
   */
  public buildGroupTree(
    events: readonly EventRecord[],
    levels: readonly EventGroupLevel[],
    keys?: ReadonlyMap<string, string>,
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
          : (keys?.get(parentTag) ?? parentTag);
      const next: GroupNode[] = [];

      for (const parent of parents) {
        if (only === undefined || parent.key === only) {
          next.push(...this.splitParent(parent, { index, keys, level }));
        } else {
          next.push(parent);
        }
      }

      parents = next;
    }

    return roots;
  }

  /**
   * Writes a derived time key as its heading, such as "March 2026" or "3 PM"; other keys as they are.
   */
  public formatDerivedKey(_field: string, key: string): string {
    const parts = this.splitKey(key);

    if (parts === null) {
      return key;
    }

    const { edge, period, raw } = parts;
    const dated = this.formatDatePeriod(period, raw);

    if (dated !== null) {
      return dated;
    }

    if (period === "hour" && edge !== DURING_FIELD_PREFIX) {
      return this.formatHour(raw) ?? key;
    }

    if (
      period === "weekday" &&
      edge !== DURING_FIELD_PREFIX &&
      /^[0-6]$/u.test(raw)
    ) {
      return WEEKDAY_NAMES[Number(raw)] ?? key;
    }

    return period === "duration" && edge === "" && raw !== "" ? raw : key;
  }
}
