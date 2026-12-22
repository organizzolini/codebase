import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";

import {
  CalendarEvent,
  CalendarEventFact,
  CalendarEventTag,
  Filter,
  Group,
  Measure,
  MetricExpression,
  TagTree,
} from "@codebase/caelundas-db";

import { FACTS_DAY_GROUP, FACTS_TAG_GROUP } from "./facts.constants";

import type { FactsGroups } from "./facts.types";
import type { SelectQueryBuilder } from "typeorm";

/**
 * Brings the filters and the facts measured over them up to date with the stored events, in SQL the catalog's measures build.
 */
@Injectable()
export class FactsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(CalendarEvent)
    private readonly calendarEventRepository: Repository<CalendarEvent>,
    @InjectRepository(CalendarEventTag)
    private readonly calendarEventTagRepository: Repository<CalendarEventTag>,
    @InjectRepository(Filter)
    private readonly filterRepository: Repository<Filter>,
    @InjectRepository(Group)
    private readonly groupRepository: Repository<Group>,
    @InjectRepository(Measure)
    private readonly measureRepository: Repository<Measure>,
    @InjectRepository(CalendarEventFact)
    private readonly calendarEventFactRepository: Repository<CalendarEventFact>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Inserts the day filters no filter holds yet, one for each local day with an event. */
  private async addDayFilters(groups: FactsGroups): Promise<void> {
    await this.filterRepository
      .createQueryBuilder()
      .insert()
      .into(Filter, ["date", "groupId"])
      .valuesFromSelect(
        this.calendarEventRepository
          .createQueryBuilder("e")
          .select("e.start_local_day", "date")
          .addSelect("cast(:dayGroup as uuid)", "group_id")
          .groupBy("e.startLocalDay")
          .setParameter("dayGroup", groups.day),
      )
      .orIgnore()
      .execute();
  }

  /** Inserts the tag filters no filter holds yet, one for each tag and descendant carried on a day, beneath that day's filter. */
  private async addTagFilters(groups: FactsGroups): Promise<void> {
    const insert = this.filterRepository
      .createQueryBuilder()
      .insert()
      .into(Filter, ["date", "groupId", "parentId", "tagId"])
      .valuesFromSelect(
        this.calendarEventRepository
          .createQueryBuilder("e")
          .select("e.start_local_day", "date")
          .addSelect("cast(:tagGroup as uuid)", "group_id")
          .addSelect("cast(d.id as uuid)", "parent_id")
          .addSelect("t.ancestor_id", "tag_id")
          .innerJoin(CalendarEventTag, "et", "et.calendarEventId = e.id")
          .innerJoin(TagTree, "t", "t.descendantId = et.tagId")
          .innerJoin(
            Filter,
            "d",
            "d.groupId = :dayGroup and d.date = e.startLocalDay",
          )
          .distinct(true)
          .setParameters({ dayGroup: groups.day, tagGroup: groups.tag }),
      )
      .orIgnore();
    await insert.execute();
  }

  /** Deletes one measure's facts no filter measures any more, a sum fallen to zero. Joined: `not in` would read every id again for each fact. */
  private async deleteGoneFacts(
    measure: Measure,
    groups: FactsGroups,
  ): Promise<void> {
    const day = this.measureDays(measure, groups).select("f.id", "filter_id");
    const tag = this.measureTags(measure, groups).select("f.id", "filter_id");

    await this.calendarEventFactRepository
      .createQueryBuilder()
      .delete()
      .from(CalendarEventFact)
      .where("measure_id = :measureId", { measureId: measure.id })
      .andWhere(
        `not exists (select 1 from (${day.getQuery()} union all ${tag.getQuery()}) "measured" where "measured"."filter_id" = "calendar_event_facts"."filter_id")`,
      )
      .setParameters({ ...day.getParameters(), ...tag.getParameters() })
      .execute();
  }

  /** Drops the facts of the measures that are no longer stored, which the catalog says by clearing the aggregate. */
  private async deleteUnusedFacts(): Promise<void> {
    await this.calendarEventFactRepository
      .createQueryBuilder()
      .delete()
      .from(CalendarEventFact)
      .where(
        `measure_id in (${this.measureRepository
          .createQueryBuilder("m")
          .select("m.id")
          .where("m.aggregate is null")
          .getQuery()})`,
      )
      .execute();
  }

  /** Drops the day filters with no event and the tag filters whose tag no event of the day carries; their facts go with them. */
  private async deleteUnwantedFilters(groups: FactsGroups): Promise<void> {
    const wanted = (group: string): SelectQueryBuilder<CalendarEvent> =>
      this.calendarEventRepository
        .createQueryBuilder("e")
        .select("1")
        .where('e.startLocalDay = "filters"."date"')
        .setParameter("group", group);
    const days = wanted(groups.day);
    const tags = wanted(groups.tag)
      .innerJoin(CalendarEventTag, "et", "et.calendarEventId = e.id")
      .innerJoin(TagTree, "t", "t.descendantId = et.tagId")
      .andWhere('t.ancestorId = "filters"."tag_id"');

    for (const [group, wantedBy] of [
      [groups.day, days],
      [groups.tag, tags],
    ] as const) {
      await this.filterRepository
        .createQueryBuilder()
        .delete()
        .from(Filter)
        .where("group_id = :group", { group })
        .andWhere(`not exists (${wantedBy.getQuery()})`)
        .execute();
    }
  }

  /** The ids of the day and tag groups. */
  private async groupIds(): Promise<FactsGroups> {
    const day = await this.groupRepository.findOneByOrFail({
      slug: FACTS_DAY_GROUP,
    });
    const tag = await this.groupRepository.findOneByOrFail({
      slug: FACTS_TAG_GROUP,
    });

    return { day: day.id, tag: tag.id };
  }

  /** Adds the measure's aggregate, over its expression and predicate, grouped by the filter `f` the events join. */
  private measured(
    measure: Measure,
    events: SelectQueryBuilder<CalendarEvent>,
  ): SelectQueryBuilder<CalendarEvent> {
    const { aggregate, expression, predicate } = measure;
    const input =
      predicate === null || predicate === undefined
        ? String(expression)
        : `case when ${predicate} then ${String(expression)} end`;
    const value = `${String(aggregate)}(${input})`;

    return events
      .select("f.id", "filter_id")
      .addSelect("cast(:measureId as uuid)", "measure_id")
      .addSelect(value, "measurement")
      .groupBy("f.id")
      .having(`${value} <> 0`)
      .setParameter("measureId", measure.id);
  }

  /** The events of each day filter, measured: one row a filter the measure does not leave at zero or none. */
  private measureDays(
    measure: Measure,
    groups: FactsGroups,
  ): SelectQueryBuilder<CalendarEvent> {
    return this.measured(
      measure,
      this.calendarEventRepository
        .createQueryBuilder("e")
        .innerJoin(
          Filter,
          "f",
          "f.groupId = :dayGroup and f.date = e.startLocalDay",
          { dayGroup: groups.day },
        ),
    );
  }

  /** The events of each tag filter, each once however many of the tag's descendants it carries, measured. */
  private measureTags(
    measure: Measure,
    groups: FactsGroups,
  ): SelectQueryBuilder<CalendarEvent> {
    return this.measured(
      measure,
      this.calendarEventRepository
        .createQueryBuilder("e")
        .innerJoin(
          `(${this.calendarEventTagRepository
            .createQueryBuilder("et")
            .select("et.calendarEventId", "event_id")
            .addSelect("t.ancestorId", "tag_id")
            .distinct(true)
            .innerJoin(TagTree, "t", "t.descendantId = et.tagId")
            .getQuery()})`,
          "c",
          "c.event_id = e.id",
        )
        .innerJoin(
          Filter,
          "f",
          "f.groupId = :tagGroup and f.date = e.startLocalDay and f.tagId = c.tag_id",
          { tagGroup: groups.tag },
        ),
    );
  }

  /** The measures to store: those with an aggregate that a metric's expression tree reads. */
  private async readStoredMeasures(): Promise<Measure[]> {
    return this.measureRepository
      .createQueryBuilder("m")
      .innerJoin(MetricExpression, "x", "x.measureId = m.id")
      .where("m.aggregate is not null")
      .orderBy("m.slug")
      .getMany();
  }

  /** Upserts one measure's facts at the day and tag filters, writing only the rows that are new or changed. */
  private async upsertFacts(
    measure: Measure,
    groups: FactsGroups,
  ): Promise<void> {
    for (const measured of [
      this.measureDays(measure, groups),
      this.measureTags(measure, groups),
    ]) {
      await this.calendarEventFactRepository
        .createQueryBuilder()
        .insert()
        .into(CalendarEventFact, ["filterId", "measureId", "measurement"])
        .valuesFromSelect(measured)
        .orUpdate(["measurement"], ["filter_id", "measure_id"], {
          skipUpdateIfNoValuesChanged: true,
        })
        .execute();
    }
  }

  // 🌎 Public Methods

  /**
   * Adds the filters of each day and tag that has an event, drops those that lost their events, then upserts the changed facts and deletes the gone, every measure as one SQL statement built from its catalog row. A run that changes nothing writes nothing. Read the views first.
   */
  public async refresh(): Promise<void> {
    const groups = await this.groupIds();

    await this.addDayFilters(groups);
    await this.addTagFilters(groups);
    await this.deleteUnwantedFilters(groups);
    await this.deleteUnusedFacts();

    for (const measure of await this.readStoredMeasures()) {
      await this.upsertFacts(measure, groups);
      await this.deleteGoneFacts(measure, groups);
    }
  }
}
