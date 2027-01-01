import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import moment from "moment-timezone";
import { Between, Repository } from "typeorm";

import { CalendarEvent } from "@codebase/caelundas-db";
import { ConditionOperator } from "@codebase/interface";
import { readLinkFiltering } from "@codebase/presentation/query-language";

import { AttributesService } from "../../../attributes/attributes.service";
import { EventsService } from "../../../events/events.service";
import { CalendarEventsInputService } from "../../../events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service";
import { EventsQueryService } from "../../../events/modules/events-query/events-query.service";
import { OPEN_DAYS } from "../../../filtering/filtering.constants";
import { FilteringService } from "../../../filtering/filtering.service";
import { EventsBinder } from "../../../filtering/modules/events-binder/events-binder.entities";

import { MOMENT_SQL, NOTIFICATION_ZONE } from "./notification-query.constants";

import type { EventsStatement } from "../../../events/modules/events-query/events-query.types";
import type { DateRange } from "../../../filtering/filtering.types";
import type { NotificationMoment } from "../../notifications.entities";
import type {
  EventMoment,
  LinkedQuery,
  LinkNode,
  NotificationQuery,
  NotificationRange,
  NotificationWindow,
  OngoingEvent,
} from "./notification-query.types";
import type { FilterNodeInput, GraphQLData } from "@codebase/interface";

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
    private readonly filteringService: FilteringService,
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
    const edges =
      moments.length === 0
        ? `${MOMENT_SQL.happen} and false`
        : moments.map((name) => MOMENT_SQL[name]).join(" union all ");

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

  /** A link's filter node as GraphQL reads it, its operators by value. */
  private toNode(node: LinkNode): GraphQLData<FilterNodeInput> {
    if ("and" in node)
      return { and: node.and.map((inner) => this.toNode(inner)) };
    if ("or" in node) return { or: node.or.map((inner) => this.toNode(inner)) };
    if ("not" in node) return { not: this.toNode(node.not) };

    const { field, operator, values } = node.condition;

    return {
      condition: { field, operator: ConditionOperator[operator], values },
    };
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

  /** A link's query, refused when the calendar could not answer it. */
  public async checkLink(link: string): Promise<LinkedQuery> {
    const query = this.readLink(link);

    this.calendarEventsInputService.readFiltering(
      query.filtering,
      await this.attributesService.index(),
    );

    return query;
  }

  /** How many minutes of the window have a moment; a filter it cannot read is refused even when none is asked for. */
  public async count(
    { filtering, moments }: NotificationQuery,
    window: NotificationWindow,
  ): Promise<number> {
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

  /**
   * A link's query, read as the site reads it. Its names are not checked, which
   * is too slow to do for every subscription each minute.
   */
  public readLink(link: string): LinkedQuery {
    const filtering = readLinkFiltering(link);

    if (filtering === undefined) {
      throw new BadRequestException(
        "The link has no filter besides its dates that can be read.",
      );
    }

    const root = this.toNode(filtering.root);
    const { dates } = this.filteringService.readDates(root);

    return { filtering: { root }, ...this.toRange(dates) };
  }
}
