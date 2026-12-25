import { BadRequestException, Injectable } from "@nestjs/common";

import { AttributesService } from "../../../attributes/attributes.service";
import { ATTRIBUTE_FIELD_PREFIX } from "../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";

import {
  ALL_ATTRIBUTES_FIELD,
  ATTRIBUTE_PREFIX,
  CALENDAR_GROUP_IDS,
  END_FIELD_PREFIX,
  eventGroupingSchema,
  HOURS_PER_HALF_DAY,
  NO_GROUP_RANK,
  OTHER_GROUP_LABEL,
  WEEKDAY_NAMES,
} from "./grouping.constants";

import type { AttributeIndex } from "../../../attributes/attributes.types";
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

  constructor(private readonly attributesService: AttributesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Rejects any picked attribute id kept out by isGroupable. */
  private assertAttributesAllowed(
    attributes: readonly string[],
    blocked: ReadonlySet<string>,
    keyById?: ReadonlyMap<string, string>,
  ): void {
    for (const attribute of attributes) {
      if (blocked.has(attribute)) {
        this.rejectBlocked(attribute, keyById);
      }
    }
  }

  /** Formats a calendar date period, from a `day` to a `century`, or null. */
  private formatDatePeriod(period: string, raw: string): null | string {
    if (period === "year" && /^\d{4}$/u.test(raw)) {
      return raw;
    }

    if (period === "decade" && /^\d{3}0$/u.test(raw)) {
      return `${raw}s`;
    }

    if (period === "century" && /^\d{2}00$/u.test(raw)) {
      return `${raw}s`;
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

  /** Whether an attribute pick names a time period or time key rather than a stored attribute. */
  private isTimeEntry(value: string): boolean {
    return CALENDAR_GROUP_IDS.some(
      (id) => value === id || value.startsWith(`${id}_`),
    );
  }

  /** Rejects an attribute id kept out by isGroupable, naming its key in the message. */
  private rejectBlocked(
    id: string,
    keyById?: ReadonlyMap<string, string>,
  ): never {
    const key = keyById?.get(id) ?? id;

    throw new BadRequestException(
      `The attribute ${key} cannot be grouped by: its isGroupable flag is off.`,
    );
  }

  /** Maps the attribute keys a level names to their ids; an unknown key becomes empty. */
  private resolveLevel(
    level: EventGroupLevelInput,
    index: AttributeIndex,
  ): EventGroupLevelInput {
    const field =
      level.field.startsWith(ATTRIBUTE_FIELD_PREFIX) &&
      level.field !== ALL_ATTRIBUTES_FIELD
        ? `${ATTRIBUTE_FIELD_PREFIX}${index.idByKey.get(level.field.slice(ATTRIBUTE_FIELD_PREFIX.length)) ?? ""}`
        : level.field;
    return {
      field,
      ...(level.attributes === undefined
        ? {}
        : {
            attributes:
              level.attributes?.map(
                (attribute) =>
                  index.idByKey.get(attribute) ??
                  (this.isTimeEntry(attribute) ? attribute : ""),
              ) ?? null,
          }),
    };
  }

  /** Splits a time key into its optional edge prefix, period name and raw value. */
  private splitKey(key: string): null | { period: string; raw: string } {
    const rest = key.startsWith(END_FIELD_PREFIX)
      ? key.slice(END_FIELD_PREFIX.length)
      : key;
    const separator = rest.indexOf("_");

    return separator === -1
      ? null
      : {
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
    index: AttributeIndex,
  ): GroupHeading {
    if (level === undefined || key === "") {
      return { key: null, label: OTHER_GROUP_LABEL, rank: NO_GROUP_RANK };
    }

    const id = level.field.startsWith(ATTRIBUTE_PREFIX)
      ? index.idByKey.get(key)
      : undefined;
    const path = id === undefined ? undefined : index.paths.get(id);

    return path === undefined
      ? { key, label: this.formatDerivedKey(key), rank: key }
      : {
          key,
          label: index.nodes.get(String(id))?.label ?? path.name,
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

    const { period, raw } = parts;
    const dated = this.formatDatePeriod(period, raw);

    if (dated !== null) {
      return dated;
    }

    if (period === "hour") {
      return this.formatHour(raw) ?? key;
    }

    if (period === "weekday" && /^[0-6]$/u.test(raw)) {
      return WEEKDAY_NAMES[Number(raw)] ?? key;
    }

    return key;
  }

  /**
   * Checks one level against isGroupable: its field's flag when it names one,
   * else its picks'.
   */
  public keepLevel(
    level: EventGroupLevelInput | null | undefined,
    blocked: ReadonlySet<string>,
    keyById?: ReadonlyMap<string, string>,
  ): EventGroupLevelInput | undefined {
    if (level === null || level === undefined) {
      return undefined;
    }

    const named =
      level.field.startsWith(ATTRIBUTE_FIELD_PREFIX) &&
      level.field !== ALL_ATTRIBUTES_FIELD
        ? [level.field.slice(ATTRIBUTE_FIELD_PREFIX.length)]
        : (level.attributes ?? []);

    this.assertAttributesAllowed(named, blocked, keyById);

    return level;
  }

  /** Validates a grouping. Throws a `ZodError` for more than the maximum levels. */
  public parse(grouping: unknown): EventGroupLevel[] {
    const { levels } = eventGroupingSchema.parse(grouping ?? {});

    return levels;
  }

  /** Resolves attribute keys to ids and rejects levels kept out by isGroupable. */
  public sanitize(
    index: AttributeIndex,
    levels: null | readonly EventGroupLevelInput[] | undefined,
  ): { levels: EventGroupLevelInput[] | null | undefined } {
    if (levels === null || levels === undefined) {
      return { levels };
    }

    const blocked = this.attributesService.findBlocked(index, "group");
    const resolvedLevels = levels.map((level) =>
      this.resolveLevel(level, index),
    );

    return {
      levels: this.sanitizeLevels(resolvedLevels, blocked, index.keyById),
    };
  }

  /** Checks each level against isGroupable, rejecting any that name a blocked attribute. */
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
