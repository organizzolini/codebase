import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTagIndex } from "../../../../../../../testing/tags/tag-index";
import { GroupingPeriodsService } from "../grouping-periods/grouping-periods.service";

import { GroupingSqlService } from "./grouping-sql.service";

import type { TagIndex } from "../../../../../tags/tags.types";
import type { EventGroupLevel } from "../../grouping.types";
import type { GroupingSource } from "./grouping-sql.types";

const service = new GroupingSqlService(new GroupingPeriodsService());

const SOURCE: GroupingSource = {
  days: "span_days",
  events: "calendar_events",
  links: "calendar_event_attributes",
};

const ROOT = "0199b1a0-0000-7000-8000-000000000001";
const MARS = "0199b1a0-0000-7000-8000-000000000002";
const MOON = "0199b1a0-0000-7000-8000-000000000003";

const INDEX: Promise<TagIndex> = createTagIndex([
  {
    children: [
      { id: MARS, key: "body_mars", name: "Mars" },
      { id: MOON, key: "body_moon", name: "Moon" },
    ],
    id: ROOT,
    key: "body",
    name: "Body",
  },
]);

/** The relations and parameters levels compile to. */
async function compile(
  levels: EventGroupLevel[],
): Promise<{ parameters: unknown[]; relations: string[] }> {
  const parameters: unknown[] = [];
  const relations = service.compile(levels, {
    index: await INDEX,
    parameters,
    source: SOURCE,
  });

  return { parameters, relations };
}

describe(GroupingSqlService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupingSqlService, {
      providers: [GroupingPeriodsService],
    });

    expect(instance).toBeInstanceOf(GroupingSqlService);
  });

  it("joins event tags to tag trees and tags for a level's picks", async () => {
    expect.hasAssertions();

    const { parameters, relations } = await compile([
      { field: `tag:${ROOT}`, tags: [MARS, MOON] },
    ]);

    expect(relations).toStrictEqual([
      "select l.calendar_event_id as event_id, g.key as group_key from calendar_event_attributes l join attribute_trees t on t.descendant_id = l.attribute_id join attributes g on g.id = t.ancestor_id where (t.ancestor_id = $1::uuid or t.ancestor_id = $2::uuid) group by l.calendar_event_id, g.id, g.key",
    ]);
    expect(parameters).toStrictEqual([MARS, MOON]);
  });

  it("is an empty relation for a level that names nothing", async () => {
    expect.hasAssertions();

    const empty =
      "select e.id as event_id, e.name as group_key from calendar_events e where false";

    await expect(
      compile([
        { field: "tag:*", tags: [] },
        { field: "nothing", tags: [] },
      ]),
    ).resolves.toStrictEqual({ parameters: [], relations: [empty, empty] });
  });

  it("derives a time key from the event's edge", async () => {
    expect.hasAssertions();

    const { relations } = await compile([{ field: "end_day", tags: [] }]);

    expect(relations).toStrictEqual([
      "select e.id as event_id, 'end_day_' || replace(cast(e.end_local_day as text), '-', '_') as group_key from calendar_events e where isfinite(e.end_local_day)",
    ]);
  });

  it("lists one row a covered period, clipped to the days of the read", async () => {
    expect.hasAssertions();

    const { parameters, relations } = await compile([
      { field: "during_month", tags: [] },
    ]);

    expect(relations[0]).toContain(
      "from calendar_events e cross join span_days d, lateral generate_series(",
    );
    expect(relations[0]).toContain("interval '1 month'");
    expect(parameters).toStrictEqual([]);
  });

  it("is empty for entries naming nothing", async () => {
    expect.hasAssertions();

    const { relations } = await compile([
      { field: "tag:*", tags: ["nothing"] },
      { field: "year", tags: ["nothing"] },
    ]);
    const empty =
      "select e.id as event_id, e.name as group_key from calendar_events e where false";

    expect(relations).toStrictEqual([empty, empty]);
  });

  it("knows which levels measure their groups over their own periods", () => {
    expect.hasAssertions();

    const level = (field: string, ...tags: string[]): EventGroupLevel => ({
      field,
      tags,
    });

    expect(service.isSpanned(level("during_month"))).toBe(true);
    expect(service.isSpanned(level("tag:*", "during-month"))).toBe(true);
    expect(service.isSpanned(level("tag:*", "during_day_2026_03_01"))).toBe(
      true,
    );
    expect(service.isSpanned(level("tag:*", "body_mars"))).toBe(false);
    expect(service.isSpanned(level("month", "during_month"))).toBe(false);
  });

  it("gives every part of a During level its period columns", async () => {
    expect.hasAssertions();

    const { relations } = await compile([
      { field: "tag:*", tags: [MARS, "during_month", "year_2026"] },
    ]);

    expect(relations[0]?.split(" as from_day")).toHaveLength(4);
    expect(relations[0]?.split(" union ")).toHaveLength(3);
  });

  it("reads the relations it is given", async () => {
    expect.hasAssertions();

    const source = { days: "days", events: "filtering", links: "links" };
    const [derived, tagged] = service.compile(
      [
        { field: "during_day", tags: [] },
        { field: `tag:${ROOT}`, tags: [MARS] },
      ],
      { index: await INDEX, parameters: [], source },
    );

    expect(derived).toContain("from filtering e cross join days d");
    expect(tagged).toContain("from links l join attribute_trees");
  });
});
