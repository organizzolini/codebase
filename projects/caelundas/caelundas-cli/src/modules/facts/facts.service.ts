import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { In, Repository } from "typeorm";

import {
  CalendarEvent,
  CalendarEventFact,
  CalendarEventTag,
  Filter,
  Group,
  Measure,
  TagTree,
} from "@codebase/caelundas-db";

import {
  FACTS_CHUNK_SIZE,
  FACTS_DAY_GROUP,
  FACTS_MEASURE_SLUGS,
  FACTS_TAG_GROUP,
  MILLISECONDS_PER_MINUTE,
} from "./facts.constants";

import type { FactsCell, FactsGroups } from "./facts.types";

/**
 * Brings the stored filters and the facts measured over them up to date with the stored events.
 */
@Injectable()
export class FactsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(CalendarEvent)
    private readonly events: Repository<CalendarEvent>,
    @InjectRepository(CalendarEventTag)
    private readonly links: Repository<CalendarEventTag>,
    @InjectRepository(TagTree)
    private readonly trees: Repository<TagTree>,
    @InjectRepository(Filter)
    private readonly filters: Repository<Filter>,
    @InjectRepository(Group)
    private readonly groups: Repository<Group>,
    @InjectRepository(Measure)
    private readonly measures: Repository<Measure>,
    @InjectRepository(CalendarEventFact)
    private readonly facts: Repository<CalendarEventFact>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Inserts the day and tag filters the cells need and none holds yet; tag filters wait for their day's id, so days go first. */
  private async addFilters(
    groups: FactsGroups,
    cells: readonly FactsCell[],
  ): Promise<void> {
    const stored = await this.filters.findBy({
      groupId: In([groups.day, groups.tag]),
    });
    const known = new Set(stored.map((filter) => this.filterKey(filter)));
    const missing = (cell: FactsCell, group: string): boolean =>
      !known.has(`${group}|${cell.day}|${cell.tagId ?? ""}`);

    const days = cells.filter(
      (cell) => cell.tagId === null && missing(cell, groups.day),
    );
    for (const chunk of this.chunksOf(days)) {
      await this.filters.insert(
        chunk.map(({ day }) => ({ groupId: groups.day, period: day })),
      );
    }

    const dayIds = await this.dayFilterIds(groups);
    const tags = cells.filter(
      (cell) => cell.tagId !== null && missing(cell, groups.tag),
    );
    for (const chunk of this.chunksOf(tags)) {
      await this.filters.insert(
        chunk.map(({ day, tagId }) => ({
          groupId: groups.tag,
          parentId: dayIds.get(day) ?? null,
          period: day,
          tagId,
        })),
      );
    }
  }

  /** The cell the events of one day, alone or with one tag, make; a measure that is zero is left out. */
  private cellOf(
    day: string,
    tagId: null | string,
    events: readonly CalendarEvent[],
  ): FactsCell {
    const spans = events.map(({ end, start }) => ({
      from: start.valueOf(),
      to: end.valueOf(),
    }));
    const starts = spans.map(({ from }) => from);
    const measurements = new Map<string, number>([
      ["events", events.length],
      ["first-start", Math.min(...starts)],
      ["last-start", Math.max(...starts)],
    ]);
    for (const [slug, value] of [
      ["perfective-events", spans.filter(({ from, to }) => from === to).length],
      ["progressive-events", spans.filter(({ from, to }) => from < to).length],
      [
        "duration",
        spans.reduce(
          (total, { from, to }) =>
            total + Math.floor((to - from) / MILLISECONDS_PER_MINUTE),
          0,
        ),
      ],
    ] as const) {
      if (value > 0) measurements.set(slug, value);
    }

    return { day, measurements, tagId };
  }

  /** The inclusive chunks of `rows` the database accepts in one statement. */
  private chunksOf<Row>(rows: readonly Row[]): Row[][] {
    const chunks: Row[][] = [];
    for (let index = 0; index < rows.length; index += FACTS_CHUNK_SIZE) {
      chunks.push(rows.slice(index, index + FACTS_CHUNK_SIZE));
    }
    return chunks;
  }

  /** The filter id of each local day, by its first date. */
  private async dayFilterIds(
    groups: FactsGroups,
  ): Promise<Map<null | string | undefined, string>> {
    const days = await this.filters.findBy({ groupId: groups.day });

    return new Map(days.map((filter) => [filter.period, filter.id]));
  }

  /** Drops the filters of days and tags that lost their events; their facts go with them. */
  private async deleteUnwantedFilters(
    groups: FactsGroups,
    cells: readonly FactsCell[],
  ): Promise<void> {
    const wanted = new Set(
      cells.map(({ day, tagId }) => this.filterKeyOf(groups, day, tagId)),
    );
    const stored = await this.filters.findBy({
      groupId: In([groups.day, groups.tag]),
    });
    const gone = stored.filter((filter) => !wanted.has(this.filterKey(filter)));

    for (const chunk of this.chunksOf(gone)) {
      await this.filters.delete({ id: In(chunk.map(({ id }) => id)) });
    }
  }

  /** The key of a fact: its filter and measure. */
  private factKey({ filterId, measureId }: CalendarEventFact): string {
    return `${filterId}|${measureId}`;
  }

  /** The key of a day or tag filter: its group, day and tag. */
  private filterKey({ groupId, period, tagId }: Filter): string {
    return `${groupId}|${period ?? ""}|${tagId ?? ""}`;
  }

  /** The key of the filter a cell belongs to. */
  private filterKeyOf(
    groups: FactsGroups,
    day: string,
    tagId: null | string,
  ): string {
    return `${tagId === null ? groups.day : groups.tag}|${day}|${tagId ?? ""}`;
  }

  /** The ids of the day and tag groups. */
  private async groupIds(): Promise<FactsGroups> {
    const day = await this.groups.findOneByOrFail({ slug: FACTS_DAY_GROUP });
    const tag = await this.groups.findOneByOrFail({ slug: FACTS_TAG_GROUP });

    return { day: day.id, tag: tag.id };
  }

  /** Hangs each tag filter beneath its day's filter, not another tag's. */
  private async placeTagFilters(groups: FactsGroups): Promise<void> {
    const dayIds = await this.dayFilterIds(groups);
    const misplaced = new Map<string, string[]>();
    const tagFilters = await this.filters.findBy({ groupId: groups.tag });
    for (const filter of tagFilters) {
      const parentId = dayIds.get(filter.period);
      if (parentId === undefined || filter.parentId === parentId) continue;
      misplaced.set(parentId, [...(misplaced.get(parentId) ?? []), filter.id]);
    }

    for (const [parentId, ids] of misplaced) {
      for (const chunk of this.chunksOf(ids)) {
        await this.filters.update({ id: In(chunk) }, { parentId });
      }
    }
  }

  /** The tags each event carries, directly or through a tag beneath them, by event id. */
  private async readCarriedTags(): Promise<Map<string, Set<string>>> {
    const [links, trees] = await Promise.all([
      this.links.find(),
      this.trees.find(),
    ]);
    const ancestorsOf = new Map<string, string[]>();
    for (const { ancestorId, descendantId } of trees) {
      ancestorsOf.set(descendantId, [
        ...(ancestorsOf.get(descendantId) ?? []),
        ancestorId,
      ]);
    }
    const carried = new Map<string, Set<string>>();
    for (const { calendarEventId, tagId } of links) {
      carried.set(
        calendarEventId,
        new Set([
          ...(carried.get(calendarEventId) ?? []),
          ...(ancestorsOf.get(tagId) ?? []),
        ]),
      );
    }

    return carried;
  }

  /**
   * Every local day with an event, and every tag with one that day, as the
   * measurements of its events. A tag counts the events of the tags beneath it,
   * each event once.
   */
  private async readCells(): Promise<FactsCell[]> {
    const events = await this.events.find({
      select: { end: true, id: true, start: true, startLocalDay: true },
    });
    const tagsOf = await this.readCarriedTags();
    const byDay = new Map<string, CalendarEvent[]>();
    const byDayAndTag = new Map<string, CalendarEvent[]>();

    for (const event of events) {
      const { startLocalDay: day } = event;

      byDay.set(day, [...(byDay.get(day) ?? []), event]);
      for (const tagId of tagsOf.get(event.id) ?? []) {
        byDayAndTag.set(`${day}|${tagId}`, [
          ...(byDayAndTag.get(`${day}|${tagId}`) ?? []),
          event,
        ]);
      }
    }

    return [
      ...[...byDay].map(([day, found]) => this.cellOf(day, null, found)),
      ...[...byDayAndTag].map(([key, found]) => {
        const [day = "", tagId = ""] = key.split("|");

        return this.cellOf(day, tagId, found);
      }),
    ];
  }

  /** Every measurement the cells hold, by fact key, for the filters and measures stored. */
  private async wantedFacts(
    groups: FactsGroups,
    cells: readonly FactsCell[],
  ): Promise<Map<string, CalendarEventFact>> {
    const storedMeasures = await this.measures.findBy({
      slug: In([...FACTS_MEASURE_SLUGS]),
    });
    const measures = new Map(storedMeasures.map(({ id, slug }) => [slug, id]));
    const storedFilters = await this.filters.findBy({
      groupId: In([groups.day, groups.tag]),
    });
    const filterIds = new Map(
      storedFilters.map((filter) => [this.filterKey(filter), filter.id]),
    );
    const wanted = new Map<string, CalendarEventFact>();
    for (const { day, measurements, tagId } of cells) {
      const filterId = filterIds.get(this.filterKeyOf(groups, day, tagId));
      for (const [slug, measurement] of measurements) {
        const measureId = measures.get(slug);
        if (filterId === undefined || measureId === undefined) continue;
        const fact = { filterId, measureId, measurement };
        wanted.set(this.factKey(fact), fact);
      }
    }

    return wanted;
  }

  /** Upserts the new or changed measurements and deletes those no cell holds any more, touching no other row. */
  private async writeFacts(
    groups: FactsGroups,
    cells: readonly FactsCell[],
  ): Promise<void> {
    const wanted = await this.wantedFacts(groups, cells);
    const storedFacts = await this.facts.find();
    const existing = new Map(
      storedFacts.map((fact) => [this.factKey(fact), fact]),
    );
    const changed = [...wanted]
      .filter(
        ([key, fact]) => existing.get(key)?.measurement !== fact.measurement,
      )
      .map(([, fact]) => fact);
    const gone = [...existing]
      .filter(([key]) => !wanted.has(key))
      .map(([, fact]) => fact);

    for (const chunk of this.chunksOf(changed)) {
      await this.facts.upsert(chunk, ["filterId", "measureId"]);
    }
    for (const chunk of this.chunksOf(gone)) await this.facts.remove(chunk);
  }

  // 🌎 Public Methods

  /**
   * Adds the filters of each day and tag that has an event, hangs each tag filter beneath its day's, drops those that lost their events, then upserts the changed measurements and deletes the gone. A run that changes nothing writes nothing. Read the views first.
   */
  public async refresh(): Promise<void> {
    const cells = await this.readCells();
    const groups = await this.groupIds();

    await this.addFilters(groups, cells);
    await this.placeTagFilters(groups);
    await this.deleteUnwantedFilters(groups, cells);
    await this.writeFacts(groups, cells);
  }
}
