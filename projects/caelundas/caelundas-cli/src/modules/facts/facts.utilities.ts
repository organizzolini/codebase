import { In } from "typeorm";

import {
  CalendarEventFact,
  Filter,
  Group,
  Measure,
} from "@codebase/caelundas-db";

import { readFactsCells } from "./facts-cells.utilities";
import {
  FACTS_CHUNK_SIZE,
  FACTS_DAY_GROUP,
  FACTS_MEASURE_SLUGS,
  FACTS_TAG_GROUP,
} from "./facts.constants";

import type { FactsCell, FactsGroups } from "./facts.types";
import type { EntityManager, Repository } from "typeorm";

// 🌎 Utilities

/**
 * Brings the filters and facts up to date with the stored events, through `manager`: adds the filters of each day and tag that has an event, hangs each tag filter beneath its day's, drops those that lost their events, then upserts the changed measurements and deletes the gone. A run that changes nothing writes nothing.
 */
export async function refreshFacts(manager: EntityManager): Promise<void> {
  const cells = await readFactsCells(manager);
  const filters = manager.getRepository(Filter);
  const groups = await groupIds(manager);

  await addFilters(filters, groups, cells);
  await placeTagFilters(filters, groups);
  await deleteUnwantedFilters(filters, groups, cells);
  await writeFacts(manager, groups, cells);
}

/** Inserts the day and tag filters the cells need and none holds yet; tag filters wait for their day's id, so days go first. */
async function addFilters(
  filters: Repository<Filter>,
  groups: FactsGroups,
  cells: readonly FactsCell[],
): Promise<void> {
  const stored = await filters.findBy({
    groupId: In([groups.day, groups.tag]),
  });
  const known = new Set(stored.map((filter) => filterKey(filter)));
  const missing = (cell: FactsCell, group: string): boolean =>
    !known.has(`${group}|${cell.day}|${cell.tagId ?? ""}`);

  const days = cells.filter(
    (cell) => cell.tagId === null && missing(cell, groups.day),
  );
  for (const chunk of chunksOf(days)) {
    await filters.insert(
      chunk.map(({ day }) => ({ groupId: groups.day, period: day })),
    );
  }

  const dayIds = await dayFilterIds(filters, groups);
  const tags = cells.filter(
    (cell) => cell.tagId !== null && missing(cell, groups.tag),
  );
  for (const chunk of chunksOf(tags)) {
    await filters.insert(
      chunk.map(({ day, tagId }) => ({
        groupId: groups.tag,
        parentId: dayIds.get(day) ?? null,
        period: day,
        tagId,
      })),
    );
  }
}

/** The inclusive chunks of `rows` the database accepts in one statement. */
function chunksOf<Row>(rows: readonly Row[]): Row[][] {
  const chunks: Row[][] = [];
  for (let index = 0; index < rows.length; index += FACTS_CHUNK_SIZE) {
    chunks.push(rows.slice(index, index + FACTS_CHUNK_SIZE));
  }
  return chunks;
}

/** The filter id of each local day, by its first date. */
async function dayFilterIds(
  filters: Repository<Filter>,
  groups: FactsGroups,
): Promise<Map<null | string | undefined, string>> {
  const days = await filters.findBy({ groupId: groups.day });

  return new Map(days.map((filter) => [filter.period, filter.id]));
}

/** Drops the filters of days and tags that lost their events; their facts go with them. */
async function deleteUnwantedFilters(
  filters: Repository<Filter>,
  groups: FactsGroups,
  cells: readonly FactsCell[],
): Promise<void> {
  const wanted = new Set(
    cells.map(
      ({ day, tagId }) =>
        `${tagId === null ? groups.day : groups.tag}|${day}|${tagId ?? ""}`,
    ),
  );
  const stored = await filters.findBy({
    groupId: In([groups.day, groups.tag]),
  });
  const gone = stored.filter((filter) => !wanted.has(filterKey(filter)));

  for (const chunk of chunksOf(gone)) {
    await filters.delete({ id: In(chunk.map(({ id }) => id)) });
  }
}

/** The key of a fact: its filter and measure. */
function factKey({ filterId, measureId }: CalendarEventFact): string {
  return `${filterId}|${measureId}`;
}

/** The key of a day or tag filter: its group, day and tag. */
function filterKey({ groupId, period, tagId }: Filter): string {
  return `${groupId}|${period ?? ""}|${tagId ?? ""}`;
}

/** The ids of the day and tag groups. */
async function groupIds(manager: EntityManager): Promise<FactsGroups> {
  const groups = manager.getRepository(Group);
  const day = await groups.findOneByOrFail({ slug: FACTS_DAY_GROUP });
  const tag = await groups.findOneByOrFail({ slug: FACTS_TAG_GROUP });
  return { day: day.id, tag: tag.id };
}

/** Hangs each tag filter beneath its day's filter, not another tag's. */
async function placeTagFilters(
  filters: Repository<Filter>,
  groups: FactsGroups,
): Promise<void> {
  const dayIds = await dayFilterIds(filters, groups);
  const misplaced = new Map<string, string[]>();
  const tagFilters = await filters.findBy({ groupId: groups.tag });
  for (const filter of tagFilters) {
    const parentId = dayIds.get(filter.period);
    if (parentId === undefined || filter.parentId === parentId) continue;
    misplaced.set(parentId, [...(misplaced.get(parentId) ?? []), filter.id]);
  }

  for (const [parentId, ids] of misplaced) {
    for (const chunk of chunksOf(ids)) {
      await filters.update({ id: In(chunk) }, { parentId });
    }
  }
}

/** Every measurement the cells hold, by fact key, for the filters and measures stored. */
async function wantedFacts(
  manager: EntityManager,
  groups: FactsGroups,
  cells: readonly FactsCell[],
): Promise<Map<string, CalendarEventFact>> {
  const storedMeasures = await manager
    .getRepository(Measure)
    .findBy({ slug: In([...FACTS_MEASURE_SLUGS]) });
  const measures = new Map(storedMeasures.map(({ id, slug }) => [slug, id]));
  const storedFilters = await manager
    .getRepository(Filter)
    .findBy({ groupId: In([groups.day, groups.tag]) });
  const filterIds = new Map(
    storedFilters.map((filter) => [filterKey(filter), filter.id]),
  );
  const wanted = new Map<string, CalendarEventFact>();
  for (const { day, measurements, tagId } of cells) {
    const filterId = filterIds.get(
      `${tagId === null ? groups.day : groups.tag}|${day}|${tagId ?? ""}`,
    );
    for (const [slug, measurement] of measurements) {
      const measureId = measures.get(slug);
      if (filterId === undefined || measureId === undefined) continue;
      const fact = { filterId, measureId, measurement };
      wanted.set(factKey(fact), fact);
    }
  }

  return wanted;
}

/** Upserts the new or changed measurements and deletes those no cell holds any more, touching no other row. */
async function writeFacts(
  manager: EntityManager,
  groups: FactsGroups,
  cells: readonly FactsCell[],
): Promise<void> {
  const facts = manager.getRepository(CalendarEventFact);
  const wanted = await wantedFacts(manager, groups, cells);
  const storedFacts = await facts.find();
  const existing = new Map(storedFacts.map((fact) => [factKey(fact), fact]));
  const changed = [...wanted]
    .filter(
      ([key, fact]) => existing.get(key)?.measurement !== fact.measurement,
    )
    .map(([, fact]) => fact);
  const gone = [...existing]
    .filter(([key]) => !wanted.has(key))
    .map(([, fact]) => fact);

  for (const chunk of chunksOf(changed)) {
    await facts.upsert(chunk, ["filterId", "measureId"]);
  }
  for (const chunk of chunksOf(gone)) await facts.remove(chunk);
}
