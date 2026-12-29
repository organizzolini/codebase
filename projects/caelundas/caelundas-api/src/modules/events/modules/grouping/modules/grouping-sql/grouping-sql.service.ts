import { Injectable } from "@nestjs/common";

import { END_HOUR_SQL } from "../../../../../filtering/filtering.constants";
import { CALENDAR_GROUP_IDS, END_FIELD_PREFIX } from "../../grouping.constants";

import { DAY_PERIODS } from "./grouping-sql.constants";

import type { EventGroupLevel } from "../../grouping.types";
import type { LevelContext } from "./grouping-sql.types";

/**
 * Compiles each grouping level to a relation of `event_id` and `group_key` over
 * `filtering` and `links`, holding the keys `GroupingService.describe` reads.
 */
@Injectable()
export class GroupingSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The key of the period a day expression falls in. */
  private keyOf(
    period: (typeof DAY_PERIODS)[number],
    day: string,
    prefix: string,
  ): string {
    const text = `cast(${day} as text)`;
    const value: Readonly<Record<typeof period, string>> = {
      century: `substr(${text}, 1, 2) || '00'`,
      day: text,
      decade: `substr(${text}, 1, 3) || '0'`,
      month: `substr(${text}, 1, 7)`,
      week: `cast(${day} - cast(extract(dow from ${day}) as integer) as text)`,
      weekday: `cast(cast(extract(dow from ${day}) as integer) as text)`,
      year: `substr(${text}, 1, 4)`,
    };

    return `'${prefix}${period}-' || ${value[period]}`;
  }

  /** The events carrying each of the attributes, beside its key. */
  private toAttributed(
    attributes: readonly string[],
    { binder, index }: LevelContext,
  ): string {
    const links = binder.link(
      attributes,
      (id) => `'${(index.keyById.get(id) ?? "").replaceAll("'", "''")}'`,
    );

    return `select l.calendar_event_id as event_id, v.value as group_key from ${links}`;
  }

  /** The keys of a derived field: the one time key it gives each event. */
  private toDerived(field: string): string {
    const id = CALENDAR_GROUP_IDS.find((candidate) => candidate === field);

    return id === undefined ? this.toEmpty() : this.toTimeKey(id);
  }

  /** A level no event falls in any group of. */
  private toEmpty(): string {
    return `select e.id as event_id, e.name as group_key from filtering e where false`;
  }

  /** The keys of one level: its picked attributes', else its derived field's. */
  private toLevel(level: EventGroupLevel, context: LevelContext): string {
    if (level.attributes.length === 0) {
      return this.toDerived(level.field);
    }

    const named = level.attributes.filter((id) => context.index.paths.has(id));

    return named.length > 0
      ? this.toAttributed(named, context)
      : this.toEmpty();
  }

  /** The one time key an event's start or end gives; none for an open edge. */
  private toTimeKey(id: string): string {
    const ended = id.startsWith(END_FIELD_PREFIX);
    const prefix = ended ? END_FIELD_PREFIX : "";
    const name = ended ? id.slice(END_FIELD_PREFIX.length) : id;
    const hour = ended ? END_HOUR_SQL : "e.start_local_hour";
    const column = `e.${ended ? "end" : "start"}_local_day`;
    // Only the hour is left once no day period matches.
    const period = DAY_PERIODS.find((candidate) => candidate === name);
    const key =
      period === undefined
        ? `'${prefix}hour-' || lpad(cast(cast(${hour} as integer) as text), 2, '0')`
        : this.keyOf(period, column, prefix);

    return `select e.id as event_id, ${key} as group_key from filtering e where isfinite(${column})`;
  }

  // 🌎 Public Methods

  /**
   * One relation a level. Left join each to `filtering`: an event with no row is
   * in the level's Other group.
   */
  public compile(
    grouping: readonly EventGroupLevel[],
    context: LevelContext,
  ): string[] {
    return grouping.map((level) => this.toLevel(level, context));
  }
}
