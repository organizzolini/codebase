import { BadRequestException, Injectable } from "@nestjs/common";

import { TAG_FIELD_PREFIX } from "../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../tags/tags.service";

import {
  ALL_TAGS_FIELD,
  CALENDAR_GROUP_IDS,
  DURING_FIELD_PREFIX,
  END_FIELD_PREFIX,
  eventGroupingSchema,
  HOURS_PER_HALF_DAY,
  NO_GROUP_RANK,
  OTHER_GROUP_LABEL,
  TAG_PREFIX,
  WEEKDAY_NAMES,
} from "./grouping.constants";
import { GroupingPeriodsService } from "./modules/grouping-periods/grouping-periods.service";

import type { TagIndex, TagPath } from "../../../tags/tags.types";
import type {
  EventGroupLevel,
  EventGroupLevelInput,
  GroupHeading,
} from "./grouping.types";

/**
 * Validates the grouping a query was given, enforces isGroupable, and names
 * and ranks the groups its SQL gives.
 */
@Injectable()
export class GroupingService {
  // 🏗 Dependency Injection

  constructor(
    private readonly naturalOrderService: NaturalOrderService,
    private readonly groupingPeriodsService: GroupingPeriodsService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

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

  /** Whether a tag pick names a time period or time key rather than a stored tag. */
  private isTimeEntry(value: string): boolean {
    const normalized = this.groupingPeriodsService.normalizeField(value);

    return CALENDAR_GROUP_IDS.some(
      (id) => normalized === id || value.startsWith(`${id}_`),
    );
  }

  /** The path a tag is named by at a level: a leaf above its depth keeps its own. */
  private pickPath(
    level: EventGroupLevel,
    id: string,
    index: TagIndex,
  ): TagPath | undefined {
    if (level.parent !== undefined) {
      return this.byRank(index, id).find(
        (path) => path.parentId === level.parent,
      );
    }

    if (level.tags.length > 0) {
      return index.primary.get(id);
    }

    const root = level.field.slice(TAG_PREFIX.length);
    const depth = level.depth ?? 1;
    const placed = this.byRank(index, id).filter(
      (path) => path.rootId === root && path.depth > 0 && path.depth <= depth,
    );

    return placed.find((path) => path.depth === depth) ?? placed[0];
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

  /** Writes a `YYYY-MM-DD` day, read as noon UTC so any zone gives that day. */
  private writeDay(day: string, options: Intl.DateTimeFormatOptions): string {
    return new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
      ...options,
      timeZone: "UTC",
    });
  }

  // 🌎 Public Methods

  /**
   * The heading of a level's group key, as the grouping SQL gives it; the empty
   * key is the group of the events the level names none of.
   */
  public describe(
    level: EventGroupLevel | undefined,
    key: string,
    index: TagIndex,
  ): GroupHeading {
    if (level === undefined || key === "") {
      return { key: null, label: OTHER_GROUP_LABEL, rank: NO_GROUP_RANK };
    }

    const id = level.field.startsWith(TAG_PREFIX)
      ? index.idByKey.get(key)
      : undefined;
    const path = id === undefined ? undefined : this.pickPath(level, id, index);

    return path === undefined
      ? { key, label: this.formatDerivedKey(key), rank: key }
      : {
          key,
          label: index.nodes.get(path.tagId)?.label ?? path.name,
          rank: path.rankPath,
        };
  }

  /**
   * Writes a derived time key as its heading, such as "March 2026" or "3 PM"; other keys as they are.
   */
  public formatDerivedKey(key: string): string {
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
}
