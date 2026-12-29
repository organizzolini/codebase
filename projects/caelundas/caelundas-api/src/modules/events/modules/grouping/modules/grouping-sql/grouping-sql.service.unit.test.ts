import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../../../testing/attributes/attribute-index";
import { EventsBinder } from "../../../../../filtering/modules/events-binder/events-binder.entities";

import { GroupingSqlService } from "./grouping-sql.service";

import type { AttributeIndex } from "../../../../../attributes/attributes.types";
import type { EventGroupLevel } from "../../grouping.types";

const service = new GroupingSqlService();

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

/** The relations levels compile to. */
async function compile(levels: EventGroupLevel[]): Promise<string[]> {
  return service.compile(levels, {
    binder: new EventsBinder(null),
    index: await INDEX,
  });
}

describe(GroupingSqlService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupingSqlService);

    expect(instance).toBeInstanceOf(GroupingSqlService);
  });

  it("reads the links to a level's picks, each beside its key", async () => {
    expect.hasAssertions();

    await expect(
      compile([{ attributes: [MARS, MOON], field: `attribute:${ROOT}` }]),
    ).resolves.toStrictEqual([
      `select l.calendar_event_id as event_id, v.value as group_key from links l join (values (cast('${MARS}' as uuid), 'body-mars'), (cast('${MOON}' as uuid), 'body-moon')) as v(attribute_id, value) on v.attribute_id = l.attribute_id`,
    ]);
  });

  it("is an empty relation for a level that names nothing", async () => {
    expect.hasAssertions();

    const empty =
      "select e.id as event_id, e.name as group_key from filtering e where false";

    await expect(
      compile([
        { attributes: [], field: "attribute:*" },
        { attributes: [], field: "nothing" },
      ]),
    ).resolves.toStrictEqual([empty, empty]);
  });

  it("derives a time key from the event's edge", async () => {
    expect.hasAssertions();

    const relations = await compile([{ attributes: [], field: "end-day" }]);

    expect(relations).toStrictEqual([
      "select e.id as event_id, 'end-day-' || cast(e.end_local_day as text) as group_key from filtering e where isfinite(e.end_local_day)",
    ]);
  });

  it("is empty for entries naming nothing", async () => {
    expect.hasAssertions();

    const relations = await compile([
      { attributes: ["nothing"], field: "attribute:*" },
      { attributes: ["nothing"], field: "year" },
    ]);
    const empty =
      "select e.id as event_id, e.name as group_key from filtering e where false";

    expect(relations).toStrictEqual([empty, empty]);
  });
});
