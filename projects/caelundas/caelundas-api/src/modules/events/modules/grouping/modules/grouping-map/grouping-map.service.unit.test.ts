import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../../../testing/attributes/attribute-index";
import { EventsBinder } from "../../../../../filtering/modules/events-binder/events-binder.entities";

import { GroupingMapService } from "./grouping-map.service";

import type { EventGroupLevel } from "../../grouping.types";
import type { QuerySqlStorage } from "@codebase/persistence";

const ROOT = "0199b1a0-0000-7000-8000-000000000001";
const MARS = "0199b1a0-0000-7000-8000-000000000002";
const MOON = "0199b1a0-0000-7000-8000-000000000003";

/** How the map says a level is stored. */
async function read(
  level: EventGroupLevel,
  binder = new EventsBinder(null),
): Promise<QuerySqlStorage | undefined> {
  const { instance } = await buildTestingModule(GroupingMapService);
  const index = await createAttributeIndex([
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

  return instance.mapOf([level], index, binder).read(level.field);
}

describe(GroupingMapService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupingMapService);

    expect(instance).toBeInstanceOf(GroupingMapService);
  });

  it("heads events by the attributes a level names, over the links it has read", async () => {
    expect.hasAssertions();

    const binder = new EventsBinder(null);
    const storage = await read(
      {
        attributes: [MOON, MARS, "nothing"],
        field: `attribute:${ROOT}`,
      },
      binder,
    );

    expect(storage).toMatchObject({
      kind: "link",
      table: "links",
      values: ["body-moon", "body-mars"],
    });

    if (storage?.kind !== "link") return;

    expect(storage.idsOf("body-mars")).toStrictEqual([MARS]);
    expect(storage.idsOf("nothing")).toStrictEqual([]);
    expect(binder.expressions[1]).toContain(
      `(values (cast('${MOON}' as uuid)), (cast('${MARS}' as uuid)))`,
    );
  });

  it.each([
    [
      "end-day",
      "case when isfinite(e.end_local_day) then 'end-day-' || cast(e.end_local_day as text) end",
    ],
    [
      "decade",
      "case when isfinite(e.start_local_day) then 'decade-' || substr(cast(e.start_local_day as text), 1, 3) || '0' end",
    ],
    [
      "hour",
      "case when isfinite(e.start_local_day) then 'hour-' || lpad(cast(cast(e.start_local_hour as integer) as text), 2, '0') end",
    ],
  ])(
    "keys %s by the event's edge, none for an open one",
    async (field, sql) => {
      expect.hasAssertions();

      await expect(read({ attributes: [], field })).resolves.toStrictEqual({
        kind: "column",
        sql,
        type: "text",
      });
    },
  );

  it("knows no level that names nothing", async () => {
    expect.hasAssertions();

    await expect(
      read({ attributes: [], field: "nothing" }),
    ).resolves.toBeUndefined();
  });
});
