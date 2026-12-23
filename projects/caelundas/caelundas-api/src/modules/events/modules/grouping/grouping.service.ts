import { BadRequestException, Injectable } from "@nestjs/common";

import {
  DURATION_BUCKETS,
  TAG_FIELD_PREFIX,
} from "../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../tags/tags.service";

import {
  ALL_TAGS_FIELD,
  CALENDAR_GROUP_IDS,
  DURING_FIELD_PREFIX,
  END_FIELD_PREFIX,
  eventGroupingSchema,
  TAG_PREFIX,
} from "./grouping.constants";
import { GroupingPeriodsService } from "./modules/grouping-periods/grouping-periods.service";
import { GroupingTreeService } from "./modules/grouping-tree/grouping-tree.service";

import type { DateRange } from "../../../filtering/filtering.types";
import type { TagIndex, TagPath } from "../../../tags/tags.types";
import type { EventRecord } from "../../events.types";
import type {
  EventGroupKey,
  EventGroupLevel,
  EventGroupLevelInput,
  GroupNode,
} from "./grouping.types";

/**
 * Validates the grouping a query was given, enforces isGroupable, and reads
 * each event's group keys at each level.
 */
@Injectable()
export class GroupingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly naturalOrderService: NaturalOrderService,
    private readonly groupingPeriodsService: GroupingPeriodsService,
    private readonly tagsService: TagsService,
    private readonly groupingTreeService: GroupingTreeService,
  ) {}

  // 🔐 Private Fields

  private readonly calendarGroupIds = new Set<string>(CALENDAR_GROUP_IDS);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Rejects any picked tag id kept out by isGroupable. */
  private assertTagsAllowed(
    tags: readonly string[],
    blocked: ReadonlySet<string>,
    keyById?: ReadonlyMap<string, string>,
  ): void {
    for (const tag of tags) {
      if (blocked.has(tag)) {
        this.rejectBlocked(tag, keyById);
      }
    }
  }

  /** Every path to a tag, the first by rank first. */
  private byRank(index: TagIndex, id: string): TagPath[] {
    return (index.paths.get(id) ?? []).toSorted((left, right) =>
      this.naturalOrderService.compareText(left.rankPath, right.rankPath),
    );
  }

  /** The days of an event within the dates asked for, or its own days when none are. */
  private coveredDays(
    event: EventRecord,
    dates: DateRange | null | undefined,
  ): DateRange {
    const own: DateRange = [event.startLocalDay, event.endLocalDay];

    return dates === undefined || dates === null
      ? own
      : this.groupingPeriodsService.intersect(own, dates);
  }

  /** The keys of a derived field: one time key, one per covered period, or none. */
  private deriveKeys(
    field: string,
    event: EventRecord,
    dates: DateRange | null | undefined,
  ): EventGroupKey[] {
    const normalized = this.groupingPeriodsService.normalizeField(field);
    const id = CALENDAR_GROUP_IDS.find((candidate) => candidate === normalized);

    if (id === undefined) {
      return [];
    }

    const during = this.groupingPeriodsService.periodOf(id);

    if (during !== null) {
      return this.groupingPeriodsService
        .listKeys(during, this.coveredDays(event, dates), DURING_FIELD_PREFIX)
        .map((key) => ({ key, label: null, path: null, rank: null }));
    }

    const ended = id.startsWith(END_FIELD_PREFIX);

    // An open edge is on no day and at no hour.
    if (
      id !== "duration" &&
      !Number.isFinite(ended ? event.end : event.start)
    ) {
      return [];
    }

    const prefix = ended ? END_FIELD_PREFIX : "";
    const day = ended ? event.endLocalDay : event.startLocalDay;
    const hour = ended ? event.endLocalHour : event.startLocalHour;
    const keys: Readonly<Record<string, () => string>> = {
      day: () => `${prefix}day_${day.replaceAll("-", "_")}`,
      duration: () => {
        const bucket = DURATION_BUCKETS.find(
          (candidate) =>
            event.durationMinutes >= candidate.minimum &&
            event.durationMinutes <= candidate.maximum,
        )?.value;

        return bucket === undefined ? "" : `duration_${bucket}`;
      },
      hour: () => `${prefix}hour_${String(hour).padStart(2, "0")}`,
      month: () => `${prefix}month_${day.slice(0, 4)}_${day.slice(5, 7)}`,
      week: () =>
        this.groupingPeriodsService.listKeys("week", [day, day], prefix)[0] ??
        "",
      weekday: () =>
        `${prefix}weekday_${String(new Date(`${day}T00:00:00Z`).getUTCDay())}`,
      year: () => `${prefix}year_${day.slice(0, 4)}`,
    };
    const key = keys[id.slice(prefix.length)]?.() ?? "";

    return key === "" ? [] : [{ key, label: null, path: null, rank: null }];
  }

  /** The calendar group id that owns a time key, or undefined for any other key. */
  private fieldOfTimeKey(key: string): string | undefined {
    let best: string | undefined;

    for (const id of CALENDAR_GROUP_IDS) {
      if (
        key.startsWith(`${id}_`) &&
        (best === undefined || id.length > best.length)
      ) {
        best = id;
      }
    }

    return best;
  }

  /** Whether none of the tags put directly on the event lies beneath a tag. */
  private isLeaf(id: string, event: EventRecord, index: TagIndex): boolean {
    return !event.directTagIds.some(
      (direct) => direct !== id && index.ancestors.get(direct)?.has(id),
    );
  }

  /** Whether a tag pick names a time period or time key rather than a stored tag. */
  private isTimeEntry(value: string): boolean {
    const normalized = this.groupingPeriodsService.normalizeField(value);

    return CALENDAR_GROUP_IDS.some(
      (id) => normalized === id || value.startsWith(`${id}_`),
    );
  }

  /** The paths of the event's tags that sit directly beneath a parent tag. */
  private pickBeneath(
    parent: string,
    event: EventRecord,
    index: TagIndex,
  ): TagPath[] {
    const picked: TagPath[] = [];

    for (const id of event.allTagIds) {
      const path = this.byRank(index, id).find(
        (candidate) => candidate.parentId === parent,
      );

      if (path !== undefined) {
        picked.push(path);
      }
    }

    return picked;
  }

  /** The paths of the event's tags at the level's depth beneath its root. */
  private pickByDepth(
    level: EventGroupLevel,
    event: EventRecord,
    index: TagIndex,
  ): TagPath[] {
    const picked: TagPath[] = [];
    const root = level.field.slice(TAG_PREFIX.length);
    const depth = level.depth ?? 1;

    for (const id of event.allTagIds) {
      const placed = this.byRank(index, id).filter(
        (path) =>
          path.rootId === root &&
          path.depth > 0 &&
          (path.depth === depth ||
            (path.depth < depth && this.isLeaf(id, event, index))),
      );
      const path =
        placed.find((candidate) => candidate.depth === depth) ?? placed[0];

      if (path !== undefined) {
        picked.push(path);
      }
    }

    return picked;
  }

  /** The paths of the picked tags the event carries, dropping what is no tag id. */
  private pickNamed(
    tags: readonly string[],
    event: EventRecord,
    index: TagIndex,
  ): TagPath[] {
    const picked: TagPath[] = [];

    for (const id of tags) {
      const path = index.primary.get(id);

      if (path !== undefined && event.allTagIds.has(id)) {
        picked.push(path);
      }
    }

    return picked;
  }

  /** Resolves explicit time-key or period picks on a level for one event. */
  private pickTimeEntries(
    entries: readonly string[],
    event: EventRecord,
    dates: DateRange | null | undefined,
  ): EventGroupKey[] {
    const matched = new Map<string, EventGroupKey>();

    for (const entry of entries) {
      const normalized = this.groupingPeriodsService.normalizeField(entry);

      if (this.calendarGroupIds.has(normalized)) {
        for (const item of this.deriveKeys(normalized, event, dates)) {
          matched.set(item.key, item);
        }

        continue;
      }

      const owner = this.fieldOfTimeKey(entry);

      if (owner === undefined) {
        continue;
      }

      for (const item of this.deriveKeys(owner, event, dates)) {
        if (item.key === entry) {
          matched.set(item.key, item);
        }
      }
    }

    return [...matched.values()];
  }

  /** Rejects a tag id kept out by isGroupable, naming its key in the message. */
  private rejectBlocked(
    id: string,
    keyById?: ReadonlyMap<string, string>,
  ): never {
    const key = keyById?.get(id) ?? id;

    throw new BadRequestException(
      `The tag ${key} cannot be grouped by: its isGroupable flag is off.`,
    );
  }

  /** Maps the tag keys a level names to their ids; an unknown key becomes empty. */
  private resolveLevel(
    level: EventGroupLevelInput,
    index: TagIndex,
  ): EventGroupLevelInput {
    const field =
      level.field.startsWith(TAG_FIELD_PREFIX) && level.field !== ALL_TAGS_FIELD
        ? `${TAG_FIELD_PREFIX}${index.idByKey.get(level.field.slice(TAG_FIELD_PREFIX.length)) ?? ""}`
        : level.field;
    const parent =
      level.parent === null || level.parent === undefined
        ? level.parent
        : (index.idByKey.get(level.parent) ?? "");
    const tags =
      level.tags === null || level.tags === undefined
        ? level.tags
        : level.tags.map(
            (tag) =>
              index.idByKey.get(tag) ?? (this.isTimeEntry(tag) ? tag : ""),
          );

    return {
      ...(level.depth === undefined ? {} : { depth: level.depth }),
      field,
      ...(parent === undefined ? {} : { parent }),
      ...(tags === undefined ? {} : { tags }),
    };
  }

  /** The keys of a tag level: the tags the event carries that the level groups by. */
  private tagKeys(
    level: EventGroupLevel,
    event: EventRecord,
    options: { dates?: DateRange | null; index: TagIndex },
  ): EventGroupKey[] {
    const { dates, index } = options;
    let picked: TagPath[];

    if (level.parent !== undefined) {
      picked = this.pickBeneath(level.parent, event, index);
    } else if (level.tags.length > 0) {
      const timeKeys = this.pickTimeEntries(level.tags, event, dates);

      picked = this.pickNamed(level.tags, event, index);

      return [
        ...picked
          .toSorted((left, right) =>
            this.naturalOrderService.compareText(left.path, right.path),
          )
          .map((path) => this.toKey(path, index)),
        ...timeKeys,
      ];
    } else {
      picked = this.pickByDepth(level, event, index);
    }

    return picked
      .toSorted((left, right) =>
        this.naturalOrderService.compareText(left.path, right.path),
      )
      .map((path) => this.toKey(path, index));
  }

  /** One tag at one place, as a group key. */
  private toKey(path: TagPath, index: TagIndex): EventGroupKey {
    return {
      key: path.tagKey,
      label: index.nodes.get(path.tagId)?.label ?? path.name,
      path: path.path,
      rank: path.rankPath,
    };
  }

  // 🌎 Public Methods

  /** Reads each event's keys at every level, one list a level, onto the event. Without dates, an open edge covers the days the events reach. */
  public annotate(
    events: readonly EventRecord[],
    grouping: readonly EventGroupLevel[],
    options: { dates?: DateRange | null; index: TagIndex },
  ): void {
    const dates =
      options.dates ?? this.groupingPeriodsService.boundDays(events);

    for (const event of events) {
      event.groups = grouping.map((level) => {
        if (level.field.startsWith(TAG_PREFIX)) {
          return this.tagKeys(level, event, { ...options, dates });
        }

        return level.tags.length > 0
          ? this.pickTimeEntries(level.tags, event, dates)
          : this.deriveKeys(level.field, event, dates);
      });
    }
  }

  /** Checks one level against isGroupable, rejecting blocked roots, parents, or picks. */
  public keepLevel(
    level: EventGroupLevelInput | null | undefined,
    blocked: ReadonlySet<string>,
    keyById?: ReadonlyMap<string, string>,
  ): EventGroupLevelInput | undefined {
    if (level === null || level === undefined) {
      return undefined;
    }

    if (level.parent && blocked.has(level.parent)) {
      this.rejectBlocked(level.parent, keyById);
    }

    if (level.tags && level.tags.length > 0) {
      this.assertTagsAllowed(level.tags, blocked, keyById);

      return level;
    }

    const root = level.field.startsWith(TAG_FIELD_PREFIX)
      ? level.field.slice(TAG_FIELD_PREFIX.length)
      : "";

    if (blocked.has(root)) {
      this.rejectBlocked(root, keyById);
    }

    return level;
  }

  /** Validates a grouping. Throws a `ZodError` for more than the maximum levels. */
  public parse(grouping: unknown): EventGroupLevel[] {
    const { levels } = eventGroupingSchema.parse(grouping ?? {});

    return levels;
  }

  /** Resolves tag keys to ids and rejects levels kept out by isGroupable. */
  public sanitize(
    index: TagIndex,
    levels: null | readonly EventGroupLevelInput[] | undefined,
  ): { levels: EventGroupLevelInput[] | null | undefined } {
    if (levels === null || levels === undefined) {
      return { levels };
    }

    const blocked = this.tagsService.findBlocked(index, "group");
    const resolvedLevels = levels.map((level) =>
      this.resolveLevel(level, index),
    );

    return {
      levels: this.sanitizeLevels(resolvedLevels, blocked, index.keyById),
    };
  }

  /** Checks each level against isGroupable, rejecting any that name a blocked tag. */
  public sanitizeLevels(
    levels: null | readonly EventGroupLevelInput[] | undefined,
    blocked: ReadonlySet<string>,
    keyById?: ReadonlyMap<string, string>,
  ): EventGroupLevelInput[] | null | undefined {
    if (levels === null || levels === undefined) {
      return levels;
    }

    const kept: EventGroupLevelInput[] = [];

    for (const level of levels) {
      const next = this.keepLevel(level, blocked, keyById);

      if (next !== undefined) {
        kept.push(next);
      }
    }

    return kept;
  }

  /** The events grouped into a tree, a level each, in default order. */
  public tree(
    events: readonly EventRecord[],
    grouping: readonly EventGroupLevel[],
    keys?: ReadonlyMap<string, string>,
  ): GroupNode[] {
    return this.groupingTreeService.buildGroupTree(events, grouping, keys);
  }
}
