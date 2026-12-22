import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import { CalendarEvent, CalendarEventTag } from "@codebase/caelundas-db";

import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../tags/tags.service";
import { MILLISECONDS_PER_MINUTE } from "../../events.constants";

import {
  BATCH_TIMEOUT_MILLISECONDS,
  EVENT_BATCH_SIZE,
  MAXIMUM_EVENTS,
} from "./event-records.constants";

import type { EventPredicate } from "../../../filtering/filtering.types";
import type { TagIndex } from "../../../tags/tags.types";
import type { EventRecord, EventsRange } from "../../events.types";
import type { EventRow, EventTagSet } from "./event-records.types";
import type { SelectQueryBuilder } from "typeorm";

/**
 * Reads stored events as records, a batch at a time: a request holds only the
 * events its filter keeps, and other requests run between batches.
 */
@Injectable()
export class EventRecordsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(CalendarEvent)
    private readonly calendarEventRepository: Repository<CalendarEvent>,
    private readonly naturalOrderService: NaturalOrderService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  /** Settles when the read before does, holding none of its events. */
  private lastRead: Promise<void> = Promise.resolve();

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * What an event reads of the tags put directly on it.
   */
  private buildTagSet(direct: readonly string[], index: TagIndex): EventTagSet {
    return {
      allTagIds: this.tagsService.closeIds(index, direct),
      directTagIds: direct,
      tags: direct
        .flatMap((id) => index.paths.get(id) ?? [])
        .toSorted((left, right) =>
          this.naturalOrderService.compareText(left.path, right.path),
        )
        .map((path) => ({
          depth: path.depth,
          id: path.tagKey,
          name: path.name,
          path: path.path,
          slug: index.nodes.get(path.tagId)?.slug ?? "",
        })),
    };
  }

  /**
   * Reads batch after batch, keeping the events that pass the test.
   */
  private async collectEvents(
    { dates }: EventsRange,
    test: EventPredicate | null,
    index: TagIndex,
  ): Promise<EventRecord[]> {
    const kept: EventRecord[] = [];
    const tagSets = new Map<string, EventTagSet>();
    let last: EventRow | undefined;

    do {
      const rows = await this.readBatch(dates, last);

      for (const event of this.toRecords(rows, index, tagSets)) {
        if (test === null || test(event)) {
          kept.push(event);
        }
      }

      if (kept.length > MAXIMUM_EVENTS) {
        throw new BadRequestException(
          `More than ${MAXIMUM_EVENTS.toLocaleString("en-US")} events match. Choose fewer days or add a filter.`,
        );
      }

      last = rows.length < EVENT_BATCH_SIZE ? undefined : rows.at(-1);
    } while (last !== undefined);

    return kept;
  }

  /**
   * The rows, or a failure once the database takes too long to answer.
   */
  private async limitWait(rows: Promise<EventRow[]>): Promise<EventRow[]> {
    let timer: NodeJS.Timeout | undefined;

    try {
      return await Promise.race([
        rows,
        new Promise<never>((_resolve, reject) => {
          timer = setTimeout(() => {
            reject(
              new ServiceUnavailableException(
                "The database took too long to answer. Try again.",
              ),
            );
          }, BATCH_TIMEOUT_MILLISECONDS);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * The next batch of rows touching the days, after the last row of the one before.
   */
  private async readBatch(
    dates: EventsRange["dates"],
    last: EventRow | undefined,
  ): Promise<EventRow[]> {
    const query = this.selectRows()
      .orderBy("event.start", "ASC")
      .addOrderBy("event.id", "ASC")
      .limit(EVENT_BATCH_SIZE);

    if (dates !== null && dates !== undefined) {
      query.andWhere(
        "event.endLocalDay >= :firstDay AND event.startLocalDay <= :lastDay",
        { firstDay: dates[0], lastDay: dates[1] },
      );
    }

    if (last !== undefined) {
      query.andWhere("(event.start, event.id) > (:lastStart, :lastId)", {
        lastId: last.id,
        lastStart: last.startCursor,
      });
    }

    return this.limitWait(query.getRawMany<EventRow>());
  }

  /**
   * Selects the columns a record needs as plain values, never as entities, which weigh several times more.
   */
  private selectRows(): SelectQueryBuilder<CalendarEvent> {
    return this.calendarEventRepository
      .createQueryBuilder("event")
      .select("event.id", "id")
      .addSelect("event.name", "name")
      .addSelect("event.note", "note")
      .addSelect("event.start", "start")
      .addSelect("CAST(event.start AS text)", "startCursor")
      .addSelect("event.end", "end")
      .addSelect("event.timezone", "timezone")
      .addSelect("CAST(event.startLocalDay AS text)", "startLocalDay")
      .addSelect("event.startLocalHour", "startLocalHour")
      .addSelect("CAST(event.endLocalDay AS text)", "endLocalDay")
      .addSelect(
        "CAST(EXTRACT(HOUR FROM event.end AT TIME ZONE event.timezone) AS int)",
        "endLocalHour",
      )
      .addSelect(
        (query: SelectQueryBuilder<CalendarEvent>) =>
          query
            .select("array_agg(link.tagId ORDER BY link.tagId)")
            .from(CalendarEventTag, "link")
            .where("link.calendarEventId = event.id"),
        "tagIds",
      );
  }

  /**
   * Rows as records, those with the same tags sharing one tag set.
   */
  private toRecords(
    rows: readonly EventRow[],
    index: TagIndex,
    tagSets: Map<string, EventTagSet>,
  ): EventRecord[] {
    return rows.map(({ startCursor: _startCursor, tagIds, ...row }) => {
      const key = tagIds?.join(",") ?? "";
      const tagSet = tagSets.get(key) ?? this.buildTagSet(tagIds ?? [], index);

      tagSets.set(key, tagSet);

      return {
        ...row,
        ...tagSet,
        durationMinutes: Math.floor(
          (row.end.getTime() - row.start.getTime()) / MILLISECONDS_PER_MINUTE,
        ),
        groups: [],
      };
    });
  }

  // 🌎 Public Methods

  /**
   * The events touching the range's local days that pass the test, by start then id. Reads run one at a time, so what they hold fits the heap; more than the maximum is a bad request.
   */
  public async read(
    range: EventsRange,
    test: EventPredicate | null,
    index: TagIndex,
  ): Promise<EventRecord[]> {
    const events = this.lastRead.then(async () =>
      this.collectEvents(range, test, index),
    );

    this.lastRead = events.then(
      () => {},
      () => {},
    );

    return events;
  }

  /**
   * The earliest events in default order, at most `limit`.
   */
  public async readFirst(
    limit: number,
    index: TagIndex,
  ): Promise<EventRecord[]> {
    const rows = await this.selectRows()
      .orderBy("event.start", "ASC")
      .addOrderBy("event.name", "ASC")
      .addOrderBy("event.id", "ASC")
      .limit(limit)
      .getRawMany<EventRow>();

    return this.toRecords(rows, index, new Map());
  }
}
