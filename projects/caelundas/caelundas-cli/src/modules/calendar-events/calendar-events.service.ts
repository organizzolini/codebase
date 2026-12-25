import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";

import {
  CaelundasDatabaseService,
  CalendarEvent,
  CalendarEventAttribute,
} from "@codebase/caelundas-db";
import { LoggerService } from "@codebase/observability";

import {
  CALENDAR_EVENT_BATCH_SIZE,
  CALENDAR_EVENT_CONFLICT_COLUMNS,
  CALENDAR_EVENT_TAG_BATCH_SIZE,
  CALENDAR_EVENT_UPDATE_COLUMNS,
  COORDINATE_DECIMAL_PLACES,
  EARLIEST_START,
  LATEST_END,
} from "./calendar-events.constants";
import { TagPathsService } from "./modules/tag-paths/tag-paths.service";
import { TagMetadataService } from "./modules/tags/modules/tag-metadata/tag-metadata.service";
import { TagsService } from "./modules/tags/tags.service";

import type {
  CalendarEventRow,
  CalendarEventTagLink,
  DetectedCalendarEvent,
  Observer,
  StoredCalendarEvent,
  UpsertOptions,
  WrittenCalendarEvent,
} from "./calendar-events.types";
import type { ClassifiedCalendarEvent } from "./modules/tags/tags.types";
import type { CalendarEdge } from "@codebase/caelundas-db";
import type { EntityManager } from "typeorm";

/**
 * Persists detected events. An event is
 * keyed by name, start, and location, and links to the tag tree nodes its
 * tags classify under.
 */
@Injectable()
export class CalendarEventsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @InjectRepository(CalendarEvent)
    private readonly calendarEventRepository: Repository<CalendarEvent>,
    private readonly tagMetadataService: TagMetadataService,
    private readonly tagPathsService: TagPathsService,
    private readonly tagsService: TagsService,
    private readonly caelundasDatabaseService: CaelundasDatabaseService,
  ) {
    this.logger.setContext(CalendarEventsService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** An instant's key: its ISO text, or the infinity an open edge is. */
  private instantKey(instant: CalendarEdge | Date): string {
    return typeof instant === "number"
      ? String(instant)
      : instant.toISOString();
  }

  /**
   * Replaces the written events' tag links: old links are deleted first, so a
   * dropped tag goes and a repeated link is inserted once.
   */
  private async replaceTagLinks(
    manager: EntityManager,
    eventIds: readonly string[],
    links: readonly CalendarEventTagLink[],
  ): Promise<void> {
    await manager.getRepository(CalendarEventAttribute).delete({
      calendarEventId: In([...eventIds]),
    });

    for (
      let offset = 0;
      offset < links.length;
      offset += CALENDAR_EVENT_TAG_BATCH_SIZE
    ) {
      await manager
        .createQueryBuilder()
        .insert()
        .into(CalendarEventAttribute)
        .values(links.slice(offset, offset + CALENDAR_EVENT_TAG_BATCH_SIZE))
        .orIgnore()
        .execute();
    }
  }

  /** The row an event becomes for one observer. */
  private toRow(
    event: StoredCalendarEvent,
    observer: Observer,
  ): CalendarEventRow {
    return {
      end: event.end,
      latitude: this.formatCoordinate(observer.latitude),
      longitude: this.formatCoordinate(observer.longitude),
      name: event.summary,
      note: event.description,
      start: event.start,
      timezone: observer.timezone,
    };
  }

  /**
   * Writes a batch of rows, updating those already stored, and returns each
   * written id by {@link calendarEventKey}.
   */
  private async writeRows(
    manager: EntityManager,
    rows: readonly CalendarEventRow[],
  ): Promise<Map<string, string>> {
    const result = await manager
      .createQueryBuilder()
      .insert()
      .into(CalendarEvent)
      .values([...rows])
      .orUpdate(
        [...CALENDAR_EVENT_UPDATE_COLUMNS],
        [...CALENDAR_EVENT_CONFLICT_COLUMNS],
      )
      .returning(["id", "name", "start", "end"])
      .execute();

    // `RETURNING` rows are the driver's raw answer, which TypeORM types as `any`.
    const { raw } = result as { raw: readonly WrittenCalendarEvent[] };

    return this.mapWrittenIds(
      raw,
      new Set(
        rows.map(({ end, name, start }) =>
          this.calendarEventKey(name, start, end),
        ),
      ),
    );
  }

  // 🌎 Public Methods

  /**
   * Keys an event by summary and instants; the end tells apart a boundary and
   * span sharing a title and start.
   */
  calendarEventKey(
    summary: string,
    start: CalendarEdge | Date,
    end: CalendarEdge | Date,
  ): string {
    return `${summary}\u0000${this.instantKey(start)}\u0000${this.instantKey(end)}`;
  }

  /**
   * A coordinate rounded to the stored decimals, as the text the column holds,
   * so writes and lookups compare exactly.
   */
  formatCoordinate(coordinate: number): string {
    return coordinate.toFixed(COORDINATE_DECIMAL_PLACES);
  }

  /**
   * Maps each stored row's key (by {@link calendarEventKey}) to its id, ignoring
   * the database's answer order; keeps only `wanted` keys.
   */
  mapWrittenIds(
    stored: readonly WrittenCalendarEvent[],
    wanted: ReadonlySet<string>,
  ): Map<string, string> {
    const ids = new Map<string, string>();

    for (const { end, id, name, start } of stored) {
      const key = this.calendarEventKey(name, start, end);

      if (wanted.has(key)) {
        ids.set(key, id);
      }
    }

    return ids;
  }

  /**
   * The event with each edge at or past an ephemeris limit made infinite, so every window that meets a span stores it alike. An instant keeps its minute.
   */
  openEdges(event: DetectedCalendarEvent): StoredCalendarEvent {
    const { end, start } = event;

    return start.isSame(end)
      ? event
      : {
          ...event,
          end: end.isBefore(LATEST_END) ? end : Infinity,
          start: start.isAfter(EARLIEST_START) ? start : -Infinity,
        };
  }

  /**
   * Refreshes the tag trees the API reads. The analytical copies follow by
   * the ingest, so nothing else is rebuilt here.
   */
  async refreshTagTrees(): Promise<void> {
    await this.caelundasDatabaseService.refreshViews(
      this.calendarEventRepository.manager,
    );
  }

  /** Seeds every node of the known taxonomy into `tags` so rare tags exist before events carry them. */
  async seedKnownTags(): Promise<void> {
    await this.calendarEventRepository.manager.transaction(async (manager) => {
      await this.tagsService.resolve(
        manager,
        this.tagMetadataService.knownTagPaths(),
      );
    });
  }

  /**
   * Trims text and collapses each run of whitespace to one space, so titles
   * never start with or carry a double space.
   */
  tidyText(text: string): string {
    return text.replaceAll(/\s+/gu, " ").trim();
  }

  /**
   * Links each written event to its tag nodes, once per pair; throws if an id
   * or node is missing, losing tags.
   */
  toTagLinks(
    batch: readonly (readonly [string, ClassifiedCalendarEvent])[],
    eventIds: ReadonlyMap<string, string>,
    tagIds: ReadonlyMap<string, string>,
  ): CalendarEventTagLink[] {
    const links = new Map<string, CalendarEventTagLink>();

    for (const [key, { event, paths }] of batch) {
      const calendarEventId = eventIds.get(key);

      if (calendarEventId === undefined) {
        throw new Error(`No id was read back for the event "${event.summary}"`);
      }

      for (const path of paths) {
        const tagId = tagIds.get(this.tagPathsService.tagPathKey(path));
        if (tagId === undefined) {
          throw new Error(
            `The tag "${path.join(" > ")}" of the event "${event.summary}" was not resolved`,
          );
        }
        links.set(`${calendarEventId}\u0000${tagId}`, {
          attributeId: tagId,
          calendarEventId,
        });
      }
    }

    return [...links.values()];
  }

  /**
   * Writes one observer's events in a single transaction, then rebuilds the read
   * tag trees, once it commits, unless `options.refreshTagTrees` is false, for a caller that writes in
   * several calls and refreshes once at the end. A repeated key keeps its last
   * occurrence.
   */
  async upsert(
    events: DetectedCalendarEvent[],
    observer: Observer,
    options: UpsertOptions = {},
  ): Promise<void> {
    const { refreshTagTrees = true } = options;
    const eventsByKey = new Map<string, ClassifiedCalendarEvent>();
    for (const detected of events) {
      const event = this.openEdges({
        ...detected,
        description: this.tidyText(detected.description),
        summary: this.tidyText(detected.summary),
      });
      eventsByKey.set(
        this.calendarEventKey(event.summary, event.start, event.end),
        {
          event,
          paths: this.tagPathsService.classifyEvent(event),
        },
      );
    }
    const keyed = [...eventsByKey.entries()];

    if (keyed.length === 0) {
      return;
    }

    await this.calendarEventRepository.manager.transaction(async (manager) => {
      const tagIds = await this.tagsService.resolve(
        manager,
        keyed.flatMap(([, { paths }]) => paths),
      );

      for (
        let offset = 0;
        offset < keyed.length;
        offset += CALENDAR_EVENT_BATCH_SIZE
      ) {
        const batch = keyed.slice(offset, offset + CALENDAR_EVENT_BATCH_SIZE);
        const ids = await this.writeRows(
          manager,
          batch.map(([, { event }]) => this.toRow(event, observer)),
        );
        await this.replaceTagLinks(
          manager,
          [...ids.values()],
          this.toTagLinks(batch, ids, tagIds),
        );
      }
    });

    if (refreshTagTrees) {
      await this.refreshTagTrees();
    }

    this.logger.info("💾 Stored events", undefined, {
      count: keyed.length,
      latitude: observer.latitude,
      longitude: observer.longitude,
      timezone: observer.timezone,
    });
  }
}
