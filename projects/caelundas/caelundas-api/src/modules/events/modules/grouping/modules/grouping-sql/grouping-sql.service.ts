import { Injectable } from "@nestjs/common";

import { END_HOUR_SQL } from "../../../../../filtering/modules/event-filter-sql/event-filter-sql.constants";
import {
  ALL_TAGS_FIELD,
  CALENDAR_GROUP_IDS,
  DURING_FIELD_PREFIX,
  END_FIELD_PREFIX,
  TAG_PREFIX,
} from "../../grouping.constants";
import { GroupingPeriodsService } from "../grouping-periods/grouping-periods.service";

import {
  DAY_PERIODS,
  NO_PERIOD_SQL,
  TABLES_SOURCE,
  toDurationKeySql,
  toTaggedSql,
} from "./grouping-sql.constants";

import type { CoveredPeriod, EventGroupLevel } from "../../grouping.types";
import type {
  GroupingSource,
  LevelContext,
  LevelOptions,
} from "./grouping-sql.types";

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

  /** One row for every period an event's days touch, within the read's days. */
  private toCovered(period: CoveredPeriod, source: GroupingSource): string {
    // Still infinite only when every event is open at both edges: no period.
    const first =
      "nullif(greatest(e.start_local_day, d.first_day), '-infinity'::date)";
    const last = "least(e.end_local_day, d.last_day)";
    const weekStart = `${first} - cast(extract(dow from ${first}) as integer)`;
    const starts: Readonly<Record<CoveredPeriod, string>> = {
      day: `cast(${first} as timestamp)`,
      month: `date_trunc('month', cast(${first} as timestamp))`,
      week: `cast(${weekStart} as timestamp)`,
      year: `date_trunc('year', cast(${first} as timestamp))`,
    };
    const step = period === "week" ? "7 days" : `1 ${period}`;

    return `select e.id as event_id, ${this.keyOf(period, "cast(p.period as date)", DURING_FIELD_PREFIX)} as group_key, p.period as from_day, p.period + interval '${step}' as next_day from ${source.events} e cross join ${source.days} d, lateral generate_series(${starts[period]}, cast(${last} as timestamp), interval '${step}') as p(period) where ${first} <= ${last}`;
  }

  /** The tags at the level's depth beneath its root, or a leaf above it. */
  private toDepth(level: EventGroupLevel, context: LevelContext): string {
    const { index } = context;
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

    return this.toTagged(exact, shallower, context);
  }

  /** The keys of a derived field: one time key, or one per covered period. */
  private toDerived(field: string, source: GroupingSource): string {
    const normalized = this.periodsService.normalizeField(field);
    const id = CALENDAR_GROUP_IDS.find((candidate) => candidate === normalized);

    if (id === undefined) {
      return this.toEmpty(source);
    }

    const during = this.periodsService.periodOf(id);

    if (during !== null) {
      return this.toCovered(during, source);
    }

    return id === "duration"
      ? toDurationKeySql(source.events)
      : this.toTimeKey(id, source.events);
  }

  /** A level no event falls in any group of. */
  private toEmpty({ events }: GroupingSource): string {
    return `select e.id as event_id, e.name as group_key from ${events} e where false`;
  }

  /** The keys of the entries picked on a level, a part each. */
  private toEntries(level: EventGroupLevel, context: LevelContext): string {
    const { index, source } = context;
    const named = level.field.startsWith(TAG_PREFIX)
      ? level.tags.filter((id) => index.primary.has(id))
      : [];
    const parts = [
      ...(named.length > 0 ? [this.toTagged(named, [], context)] : []),
      ...level.tags.flatMap((entry) => this.toTimeEntry(entry, context)),
    ];
    // Beside During periods, the other parts give no period of their own.
    const columns = this.isSpanned(level)
      ? parts.map((part) =>
          part.includes(" as from_day")
            ? part
            : `select q.*, ${NO_PERIOD_SQL} from (${part}) as q`,
        )
      : parts;

    return columns.length === 0
      ? this.toEmpty(source)
      : columns.join(" union ");
  }

  /** The keys of one level. */
  private toLevel(level: EventGroupLevel, context: LevelContext): string {
    const tagged = level.field.startsWith(TAG_PREFIX);

    if (tagged && level.parent !== undefined) {
      const children = context.index.children.get(level.parent) ?? [];

      return this.toTagged(children, [], context);
    }

    if (level.tags.length > 0) {
      return this.toEntries(level, context);
    }

    return tagged
      ? this.toDepth(level, context)
      : this.toDerived(level.field, context.source);
  }

  /**
   * The events carrying each of the tags. A tag among `leaves` counts only
   * where the event carries nothing beneath it.
   */
  private toTagged(
    tags: readonly string[],
    leaves: readonly string[],
    { parameters, source }: LevelContext,
  ): string {
    const ids = [...tags, ...leaves];

    if (ids.length === 0) {
      return this.toEmpty(source);
    }

    // Not `in (...)`: Postgres reads that as an array, which loses the types.
    const anyOf = (column: string, picked: readonly string[]): string =>
      picked
        .map((id) => `${column} = ${this.bind(parameters, id, "uuid")}`)
        .join(" or ");
    const relation = `${toTaggedSql(source.links)} where (${anyOf("t.ancestor_id", ids)}) group by l.calendar_event_id, g.id, g.key`;

    if (leaves.length === 0) {
      return relation;
    }

    const exempt = tags.length > 0 ? ` or ${anyOf("g.id", tags)}` : "";

    return `${relation} having min(cast(l.tag_id = t.ancestor_id as integer)) = 1${exempt}`;
  }

  /** The rows of one time period or time key picked on a level. */
  private toTimeEntry(
    entry: string,
    { parameters, source }: LevelContext,
  ): string[] {
    const normalized = this.periodsService.normalizeField(entry);

    if (this.calendarGroupIds.has(normalized)) {
      return [this.toDerived(normalized, source)];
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
   * to the events: an event with no row is in the level's Other group. A During
   * level also gives each period's `from_day` and `next_day`.
   */
  public compile(
    grouping: readonly EventGroupLevel[],
    { index, parameters, source = TABLES_SOURCE }: LevelOptions,
  ): string[] {
    const context = { index, parameters, source };

    return grouping.map((level) => this.toLevel(level, context));
  }

  /** Whether a level gives During keys, whose groups span their own periods. */
  public isSpanned(level: EventGroupLevel): boolean {
    const during = (entry: string): boolean =>
      this.periodsService.normalizeField(entry).startsWith(DURING_FIELD_PREFIX);

    return (
      this.periodsService.periodOf(level.field) !== null ||
      ((level.field === "" || level.field === ALL_TAGS_FIELD) &&
        level.tags.some((entry) => during(entry)))
    );
  }
}
