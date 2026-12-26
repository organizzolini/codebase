import { Injectable } from "@nestjs/common";

import { END_HOUR_SQL } from "../../../../../filtering/modules/event-filter-sql/event-filter-sql.constants";
import {
  ATTRIBUTE_PREFIX,
  CALENDAR_GROUP_IDS,
  END_FIELD_PREFIX,
} from "../../grouping.constants";

import { DAY_PERIODS, toAttributedSql } from "./grouping-sql.constants";

import type { EventGroupLevel } from "../../grouping.types";
import type { GroupingSource, LevelContext } from "./grouping-sql.types";

/**
 * Compiles each grouping level to a relation of `event_id` and `group_key` over
 * the analytical tables, holding the keys `GroupingService.describe` reads.
 */
@Injectable()
export class GroupingSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  private readonly calendarGroupIds = new Set<string>(CALENDAR_GROUP_IDS);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Binds a value to the next placeholder, cast to its type. */
  private bind(parameters: unknown[], value: unknown, type: string): string {
    return `$${String(parameters.push(value))}::${type}`;
  }

  /** The key of the period a day expression falls in. */
  private keyOf(
    period: (typeof DAY_PERIODS)[number],
    day: string,
    prefix: string,
  ): string {
    const text = `cast(${day} as text)`;
    const value: Readonly<Record<typeof period, string>> = {
      century: `substr(${text}, 1, 2) || '00'`,
      day: `replace(${text}, '-', '_')`,
      decade: `substr(${text}, 1, 3) || '0'`,
      month: `replace(substr(${text}, 1, 7), '-', '_')`,
      week: `replace(cast(${day} - cast(extract(dow from ${day}) as integer) as text), '-', '_')`,
      weekday: `cast(cast(extract(dow from ${day}) as integer) as text)`,
      year: `substr(${text}, 1, 4)`,
    };

    return `'${prefix}${period}_' || ${value[period]}`;
  }

  /** The events carrying each of the attributes, or one beneath it. */
  private toAttributed(
    attributes: readonly string[],
    { parameters, source }: LevelContext,
  ): string {
    // Not `in (...)`: Postgres reads that as an array, which loses the types.
    const anyOf = attributes
      .map((id) => `t.ancestor_id = ${this.bind(parameters, id, "uuid")}`)
      .join(" or ");

    return `${toAttributedSql(source.links)} where (${anyOf}) group by l.calendar_event_id, g.id, g.key`;
  }

  /** The keys of a derived field: the one time key it gives each event. */
  private toDerived(field: string, source: GroupingSource): string {
    const id = CALENDAR_GROUP_IDS.find((candidate) => candidate === field);

    return id === undefined
      ? this.toEmpty(source)
      : this.toTimeKey(id, source.events);
  }

  /** A level no event falls in any group of. */
  private toEmpty({ events }: GroupingSource): string {
    return `select e.id as event_id, e.name as group_key from ${events} e where false`;
  }

  /** The keys of the entries picked on a level, a part each. */
  private toEntries(level: EventGroupLevel, context: LevelContext): string {
    const { index, source } = context;
    const named = level.field.startsWith(ATTRIBUTE_PREFIX)
      ? level.attributes.filter((id) => index.paths.has(id))
      : [];
    const parts = [
      ...(named.length > 0 ? [this.toAttributed(named, context)] : []),
      ...level.attributes.flatMap((entry) => this.toTimeEntry(entry, context)),
    ];
    return parts.length === 0 ? this.toEmpty(source) : parts.join(" union ");
  }

  /** The keys of one level: its picks, else its derived field's. */
  private toLevel(level: EventGroupLevel, context: LevelContext): string {
    return level.attributes.length > 0
      ? this.toEntries(level, context)
      : this.toDerived(level.field, context.source);
  }

  /** The rows of one time period or time key picked on a level. */
  private toTimeEntry(
    entry: string,
    { parameters, source }: LevelContext,
  ): string[] {
    if (this.calendarGroupIds.has(entry)) {
      return [this.toDerived(entry, source)];
    }

    // The longest id prefixing the key owns it: `end_day` over `day`.
    const [owner] = CALENDAR_GROUP_IDS.filter((id) =>
      entry.startsWith(`${id}_`),
    ).toSorted((left, right) => right.length - left.length);

    if (owner === undefined) {
      return [];
    }

    const derived = this.toDerived(owner, source);

    return [
      `select * from (${derived}) as derived where group_key = ${this.bind(parameters, entry, "text")}`,
    ];
  }

  /** The one time key an event's start or end gives; none for an open edge. */
  private toTimeKey(id: string, events: string): string {
    const ended = id.startsWith(END_FIELD_PREFIX);
    const prefix = ended ? END_FIELD_PREFIX : "";
    const name = ended ? id.slice(END_FIELD_PREFIX.length) : id;
    const hour = ended ? END_HOUR_SQL : "e.start_local_hour";
    const column = `e.${ended ? "end" : "start"}_local_day`;
    // Only the hour is left once no day period matches.
    const period = DAY_PERIODS.find((candidate) => candidate === name);
    const key =
      period === undefined
        ? `'${prefix}hour_' || lpad(cast(cast(${hour} as integer) as text), 2, '0')`
        : this.keyOf(period, column, prefix);

    return `select e.id as event_id, ${key} as group_key from ${events} e where isfinite(${column})`;
  }

  // 🌎 Public Methods

  /**
   * One relation a level, pushing its values onto `parameters`. Left join each
   * to the events: an event with no row is in the level's Other group.
   */
  public compile(
    grouping: readonly EventGroupLevel[],
    context: LevelContext,
  ): string[] {
    return grouping.map((level) => this.toLevel(level, context));
  }
}
