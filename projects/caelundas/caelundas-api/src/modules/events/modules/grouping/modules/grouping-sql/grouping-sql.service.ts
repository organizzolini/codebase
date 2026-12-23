import { Injectable } from "@nestjs/common";

import { END_HOUR_SQL } from "../../../../../filtering/modules/event-filter-sql/event-filter-sql.constants";
import {
  CALENDAR_GROUP_IDS,
  DURING_FIELD_PREFIX,
  END_FIELD_PREFIX,
  TAG_PREFIX,
} from "../../grouping.constants";
import { GroupingPeriodsService } from "../grouping-periods/grouping-periods.service";

import {
  DAY_PERIODS,
  DURATION_KEY_SQL,
  EMPTY_RELATION_SQL,
  TAGGED_SQL,
  toFirstDaySql,
  toLastDaySql,
} from "./grouping-sql.constants";

import type { DateRange } from "../../../../../filtering/filtering.types";
import type { TagIndex } from "../../../../../tags/tags.types";
import type { CoveredPeriod, EventGroupLevel } from "../../grouping.types";

/**
 * Compiles each grouping level to a relation of `event_id` and `group_key` over
 * the analytical tables, holding the keys `GroupingService.describe` reads.
 */
@Injectable()
export class GroupingSqlService {
  // 🏗 Dependency Injection

  constructor(private readonly periodsService: GroupingPeriodsService) {}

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
    period: "weekday" | CoveredPeriod,
    day: string,
    prefix: string,
  ): string {
    const text = `cast(${day} as text)`;
    const value: Readonly<Record<typeof period, string>> = {
      day: `replace(${text}, '-', '_')`,
      month: `replace(substr(${text}, 1, 7), '-', '_')`,
      week: `replace(cast(${day} - cast(extract(dow from ${day}) as integer) as text), '-', '_')`,
      weekday: `cast(cast(extract(dow from ${day}) as integer) as text)`,
      year: `substr(${text}, 1, 4)`,
    };

    return `'${prefix}${period}_' || ${value[period]}`;
  }

  /**
   * One row for every period an event's days touch, within the queried days,
   * or else the days the events reach, which is as far as an open edge goes.
   */
  private toCovered(
    period: CoveredPeriod,
    dates: DateRange | null | undefined,
    parameters: unknown[],
  ): string {
    const [from, to] =
      dates === null || dates === undefined
        ? [
            `(select ${toFirstDaySql("b")} from calendar_events b)`,
            `(select ${toLastDaySql("b")} from calendar_events b)`,
          ]
        : [
            this.bind(parameters, dates[0], "date"),
            this.bind(parameters, dates[1], "date"),
          ];
    // Still infinite only when every event is open at both edges: no period.
    const first = `nullif(greatest(e.start_local_day, ${from}), '-infinity'::date)`;
    const last = `least(e.end_local_day, ${to})`;
    const weekStart = `${first} - cast(extract(dow from ${first}) as integer)`;
    const starts: Readonly<Record<CoveredPeriod, string>> = {
      day: `cast(${first} as timestamp)`,
      month: `date_trunc('month', cast(${first} as timestamp))`,
      week: `cast(${weekStart} as timestamp)`,
      year: `date_trunc('year', cast(${first} as timestamp))`,
    };
    const step = period === "week" ? "7 days" : `1 ${period}`;

    return `select e.id as event_id, ${this.keyOf(period, "cast(p.period as date)", DURING_FIELD_PREFIX)} as group_key from calendar_events e, lateral generate_series(${starts[period]}, cast(${last} as timestamp), interval '${step}') as p(period) where ${first} <= ${last}`;
  }

  /** The tags at the level's depth beneath its root, or a leaf above it. */
  private toDepth(
    level: EventGroupLevel,
    index: TagIndex,
    parameters: unknown[],
  ): string {
    const root = level.field.slice(TAG_PREFIX.length);
    const depth = level.depth ?? 1;
    const exact: string[] = [];
    const shallower: string[] = [];

    for (const [id, paths] of index.paths) {
      const depths = paths
        .filter((path) => path.rootId === root && path.depth > 0)
        .map((path) => path.depth);

      if (depths.includes(depth)) {
        exact.push(id);
      } else if (depths.some((found) => found < depth)) {
        shallower.push(id);
      }
    }

    return this.toTagged(exact, shallower, parameters);
  }

  /** The keys of a derived field: one time key, or one per covered period. */
  private toDerived(
    field: string,
    dates: DateRange | null | undefined,
    parameters: unknown[],
  ): string {
    const normalized = this.periodsService.normalizeField(field);
    const id = CALENDAR_GROUP_IDS.find((candidate) => candidate === normalized);

    if (id === undefined) {
      return EMPTY_RELATION_SQL;
    }

    const during = this.periodsService.periodOf(id);

    if (during !== null) {
      return this.toCovered(during, dates, parameters);
    }

    return id === "duration" ? DURATION_KEY_SQL : this.toTimeKey(id);
  }

  /** The keys of one level. */
  private toLevel(
    level: EventGroupLevel,
    options: { dates?: DateRange | null | undefined; index: TagIndex },
    parameters: unknown[],
  ): string {
    const { dates, index } = options;
    const tagged = level.field.startsWith(TAG_PREFIX);

    if (tagged && level.parent !== undefined) {
      return this.toTagged(
        index.children.get(level.parent) ?? [],
        [],
        parameters,
      );
    }

    if (level.tags.length > 0) {
      const named = tagged
        ? level.tags.filter((id) => index.primary.has(id))
        : [];
      const parts = [
        ...(named.length > 0 ? [this.toTagged(named, [], parameters)] : []),
        ...level.tags.flatMap((entry) =>
          this.toTimeEntry(entry, dates, parameters),
        ),
      ];

      return parts.length === 0 ? EMPTY_RELATION_SQL : parts.join(" union ");
    }

    return tagged
      ? this.toDepth(level, index, parameters)
      : this.toDerived(level.field, dates, parameters);
  }

  /**
   * The events carrying each of the tags. A tag among `leaves` counts only
   * where the event carries nothing beneath it.
   */
  private toTagged(
    tags: readonly string[],
    leaves: readonly string[],
    parameters: unknown[],
  ): string {
    const ids = [...tags, ...leaves];

    if (ids.length === 0) {
      return EMPTY_RELATION_SQL;
    }

    // Not `in (...)`: Postgres reads that as an array, which loses the types.
    const anyOf = (column: string, picked: readonly string[]): string =>
      picked
        .map((id) => `${column} = ${this.bind(parameters, id, "uuid")}`)
        .join(" or ");
    const relation = `${TAGGED_SQL} where (${anyOf("t.ancestor_id", ids)}) group by l.calendar_event_id, g.id, g.key`;

    if (leaves.length === 0) {
      return relation;
    }

    const exempt = tags.length > 0 ? ` or ${anyOf("g.id", tags)}` : "";

    return `${relation} having min(cast(l.tag_id = t.ancestor_id as integer)) = 1${exempt}`;
  }

  /** The rows of one time period or time key picked on a level. */
  private toTimeEntry(
    entry: string,
    dates: DateRange | null | undefined,
    parameters: unknown[],
  ): string[] {
    const normalized = this.periodsService.normalizeField(entry);

    if (this.calendarGroupIds.has(normalized)) {
      return [this.toDerived(normalized, dates, parameters)];
    }

    // The longest id prefixing the key owns it: `end_day` over `day`.
    const [owner] = CALENDAR_GROUP_IDS.filter((id) =>
      entry.startsWith(`${id}_`),
    ).toSorted((left, right) => right.length - left.length);

    if (owner === undefined) {
      return [];
    }

    const derived = this.toDerived(owner, dates, parameters);

    return [
      `select event_id, group_key from (${derived}) as derived where group_key = ${this.bind(parameters, entry, "text")}`,
    ];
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
        ? `'${prefix}hour_' || lpad(cast(cast(${hour} as integer) as text), 2, '0')`
        : this.keyOf(period, column, prefix);

    return `select e.id as event_id, ${key} as group_key from calendar_events e where isfinite(${column})`;
  }

  // 🌎 Public Methods

  /**
   * One relation a level, pushing its values onto `parameters`. Left join each
   * to the events: an event with no row is in the level's Other group.
   */
  public compile(
    grouping: readonly EventGroupLevel[],
    options: { dates?: DateRange | null | undefined; index: TagIndex },
    parameters: unknown[],
  ): string[] {
    return grouping.map((level) => this.toLevel(level, options, parameters));
  }
}
