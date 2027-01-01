import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import moment from "moment-timezone";
import { Between, Repository } from "typeorm";

import { CalendarEvent } from "@codebase/caelundas-db";

import { AttributesService } from "../../../attributes/attributes.service";
import { EventsService } from "../../../events/events.service";
import { CalendarEventsInputService } from "../../../events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service";
import { EventsQueryService } from "../../../events/modules/events-query/events-query.service";
import { OPEN_DAYS } from "../../../filtering/filtering.constants";
import { EventsBinder } from "../../../filtering/modules/events-binder/events-binder.entities";

import { MOMENT_SQL, NOTIFICATION_ZONE } from "./notification-query.constants";

import type { EventsStatement } from "../../../events/modules/events-query/events-query.types";
import type { DateRange } from "../../../filtering/filtering.types";
import type { NotificationMoment } from "../../notifications.entities";
import type {
  EventMoment,
  NotificationQuery,
  NotificationRange,
  NotificationWindow,
  OngoingEvent,
} from "./notification-query.types";
import type { FilteringInput, GraphQLData } from "@codebase/interface";

/**
 * Reads the moments of a query's events: when each happens, starts or ends.
 */
@Injectable()
export class NotificationQueryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly attributesService: AttributesService,
    private readonly calendarEventsInputService: CalendarEventsInputService,
    @InjectRepository(CalendarEvent)
    private readonly calendarEventRepository: Repository<CalendarEvent>,
    private readonly eventsQueryService: EventsQueryService,
    private readonly eventsService: EventsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The part of a window on the days; none when they do not meet. */
  private clip(
    { from, to }: NotificationWindow,
    dates: DateRange | null,
  ): NotificationWindow | null {
    const { firstDay, lastDay } = this.toRange(dates);
    // A window starts after its `from`, and an event can be at midnight.
    const first = firstDay === null ? from : this.startOf(firstDay, 0);
    const last = lastDay === null ? to : this.startOf(lastDay, 1);
    const clipped = {
      from: new Date(Math.max(from.getTime(), first.getTime())),
      to: new Date(Math.min(to.getTime(), last.getTime())),
    };

    return clipped.from < clipped.to ? clipped : null;
  }

  /** `moments`: those of the query's events in the window. */
  private compileMoments(moments: readonly NotificationMoment[]): string {
    const edges = moments.map((name) => MOMENT_SQL[name]).join(" union all ");

    return `moments as (select edges.* from (${edges}) as edges, due where instant > due.since and instant <= due.until)`;
  }

  /**
   * Runs `select` over `filtering`, the query's events, and `due`, the part of
   * the window on its days; nothing when they leave none.
   */
  private async read<Row extends object>(
    filteringInput: NotificationQuery["filtering"],
    window: NotificationWindow,
    select: Pick<EventsStatement, "sort" | "sql"> & { expressions: string[] },
  ): Promise<Row[]> {
    const index = await this.attributesService.index();
    const { dates, filter } = this.calendarEventsInputService.readFiltering(
      filteringInput,
      index,
    );
    const clipped = this.clip(window, dates);

    if (clipped === null) return [];

    const days: DateRange = [this.toDay(clipped.from), this.toDay(clipped.to)];
    const binder = new EventsBinder(days);
    const filtering = await this.eventsQueryService.compileFiltering(
      { filter, index },
      binder,
    );
    const expressions = [
      ...binder.expressions,
      filtering,
      `due as (select cast('${clipped.from.toISOString()}' as timestamptz) as since, cast('${clipped.to.toISOString()}' as timestamptz) as until)`,
      ...select.expressions,
    ];

    return this.eventsService.query<Row>({
      parameters: [...binder.parameters],
      sort: select.sort,
      sql: `with ${expressions.join(", ")} ${select.sql}`,
    });
  }

  /** The last instant before a day, or before the one some days after it. */
  private startOf(day: string, after: number): Date {
    return moment
      .tz(day, NOTIFICATION_ZONE)
      .add(after, "days")
      .subtract(1, "millisecond")
      .toDate();
  }

  /** The local day of an instant. */
  private toDay(instant: Date): string {
    return moment.tz(instant, NOTIFICATION_ZONE).format("YYYY-MM-DD");
  }

  /** The days of a range, an open end as null. */
  private toRange(dates: DateRange | null): NotificationRange {
    const [first, last] = dates ?? OPEN_DAYS;

    return {
      firstDay: first === OPEN_DAYS[0] ? null : first,
      lastDay: last === OPEN_DAYS[1] ? null : last,
    };
  }

  // 🌎 Public Methods

  /** How many minutes of the window have a moment. */
  public async count(
    { filtering, moments }: NotificationQuery,
    window: NotificationWindow,
  ): Promise<number> {
    if (moments.length === 0) return 0;

    const [row] = await this.read<{ count: string }>(filtering, window, {
      expressions: [this.compileMoments(moments)],
      sort: ["count"],
      sql: "select count(distinct instant) as count from moments",
    });

    return Number(row?.count ?? 0);
  }

  /** The moments in the window, in their order. */
  public async findMoments(
    { filtering, moments }: NotificationQuery,
    window: NotificationWindow,
  ): Promise<EventMoment[]> {
    if (moments.length === 0) return [];

    const rows = await this.read<EventMoment & { id: string }>(
      filtering,
      window,
      {
        expressions: [this.compileMoments(moments)],
        sort: ["instant", "moment", "name", "id"],
        sql: "select id, name, moment, instant from moments",
      },
    );

    return rows.map(({ instant, moment: kind, name }) => ({
      instant,
      moment: kind,
      name,
    }));
  }

  /** The lasting events going on at an instant of the query's days, the first to end first. */
  public async findOngoing(
    { filtering }: Pick<NotificationQuery, "filtering">,
    at: Date,
  ): Promise<OngoingEvent[]> {
    const rows = await this.read<OngoingEvent & { id: string }>(
      filtering,
      { from: moment(at).subtract(1, "millisecond").toDate(), to: at },
      {
        expressions: [],
        sort: ["until", "name", "id"],
        sql: `select e.id, e.name, e.start as since, e."end" as until from filtering e, due where e.start <= due.until and e."end" > due.until`,
      },
    );

    return rows.map(({ name, since, until }) => ({ name, since, until }));
  }

  /** Whether any event at all starts or ends in the window, which is cheap to ask. */
  public async hasMoments({ from, to }: NotificationWindow): Promise<boolean> {
    const between = Between(moment(from).add(1, "millisecond"), moment(to));

    return this.calendarEventRepository.exists({
      where: [{ start: between }, { end: between }],
    });
  }

  /** The days a filter binds its query to. */
  public async readRange(
    filtering: GraphQLData<FilteringInput>,
  ): Promise<NotificationRange> {
    const { dates } = this.calendarEventsInputService.readFiltering(
      filtering,
      await this.attributesService.index(),
    );

    return this.toRange(dates);
  }
}
