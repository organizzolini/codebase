import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../../../testing/attributes/attribute-index";

import { GroupingSqlService } from "./grouping-sql.service";

import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type { EventGroupLevel } from "../../grouping.types";
import type { GroupingSource } from "./grouping-sql.types";

const service = new GroupingSqlService();

const SOURCE: GroupingSource = {
  events: "calendar_events",
  links: "calendar_event_attributes",
};

const ROOT = "0199b1a0-0000-7000-8000-000000000001";
const MARS = "0199b1a0-0000-7000-8000-000000000002";
const MOON = "0199b1a0-0000-7000-8000-000000000003";

const INDEX: Promise<AttributeIndex> = createAttributeIndex([
  {
    children: [
      { id: MARS, key: "body-mars", name: "Mars" },
      { id: MOON, key: "body-moon", name: "Moon" },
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

    const { instance } = await buildTestingModule(GroupingSqlService);

    expect(instance).toBeInstanceOf(GroupingSqlService);
  });

  it("joins event attributes to attribute trees and attributes for a level's picks", async () => {
    expect.hasAssertions();

    const { parameters, relations } = await compile([
      { attributes: [MARS, MOON], field: `attribute:${ROOT}` },
    ]);

    expect(relations).toStrictEqual([
      "select l.calendar_event_id as event_id, replace(g.key, '_', '-') as group_key from calendar_event_attributes l join attribute_trees t on t.descendant_id = l.attribute_id join attributes g on g.id = t.ancestor_id where (t.ancestor_id = $1::uuid or t.ancestor_id = $2::uuid) group by l.calendar_event_id, g.id, g.key",
    ]);
    expect(parameters).toStrictEqual([MARS, MOON]);
  });

  it("is an empty relation for a level that names nothing", async () => {
    expect.hasAssertions();

    const empty =
      "select e.id as event_id, e.name as group_key from calendar_events e where false";

    await expect(
      compile([
        { attributes: [], field: "attribute:*" },
        { attributes: [], field: "nothing" },
      ]),
    ).resolves.toStrictEqual({ parameters: [], relations: [empty, empty] });
  });

  it("derives a time key from the event's edge", async () => {
    expect.hasAssertions();

    const { relations } = await compile([{ attributes: [], field: "end-day" }]);

    expect(relations).toStrictEqual([
      "select e.id as event_id, 'end-day-' || cast(e.end_local_day as text) as group_key from calendar_events e where isfinite(e.end_local_day)",
    ]);
  });

  it("is empty for entries naming nothing", async () => {
    expect.hasAssertions();

    const { relations } = await compile([
      { attributes: ["nothing"], field: "attribute:*" },
      { attributes: ["nothing"], field: "year" },
    ]);
    const empty =
      "select e.id as event_id, e.name as group_key from calendar_events e where false";

    expect(relations).toStrictEqual([empty, empty]);
  });

  it("reads the relations it is given", async () => {
    expect.hasAssertions();

    const source = { events: "filtering", links: "links" };
    const [derived, attributed] = service.compile(
      [
        { attributes: [], field: "decade" },
        { attributes: [MARS], field: `attribute:${ROOT}` },
      ],
      { index: await INDEX, parameters: [], source },
    );

    expect(derived).toBe(
      "select e.id as event_id, 'decade-' || substr(cast(e.start_local_day as text), 1, 3) || '0' as group_key from filtering e where isfinite(e.start_local_day)",
    );
    expect(attributed).toContain("from links l join attribute_trees");
  });
});
