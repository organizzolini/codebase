import { describe, expect, it } from "vitest";

import { SortLevelInput, SortOrder } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ATTRIBUTES_PROVIDERS,
  createAttributeIndex,
} from "../../../../../testing/attributes/attribute-index";
import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../../../testing/metrics/metric-catalog";
import { AttributesService } from "../../../attributes/attributes.service";
import { EventsBinder } from "../../../filtering/modules/events-binder/events-binder.entities";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";

import { RESERVED_SORT_FIELDS } from "./sorting.constants";
import { SortingService } from "./sorting.service";

import type { AttributeSpec } from "../../../../../testing/attributes/attribute-index";
import type { SortLevel } from "./sorting.types";

const SIGN: AttributeSpec = {
  children: [
    { id: "taurus", name: "Taurus", rank: 2 },
    { id: "aries", name: "Aries", rank: 1 },
  ],
  id: "sign",
  name: "Sign",
  rank: 1,
};
const HIDDEN: AttributeSpec = {
  flags: { isSortable: false },
  id: "0199b1a0-0000-7000-8000-000000000099",
  key: "hidden",
  name: "Hidden",
  rank: 2,
};
const PROVIDERS = [
  ...ATTRIBUTES_PROVIDERS,
  { provide: MeasuresService, useValue: createMeasuresService() },
];

/** A level as resolved, ascending. */
function asc(
  kind: "duration" | "end" | "name",
  attribute?: undefined,
): SortLevel;
function asc(kind: "attribute", attribute: string): SortLevel;
function asc(
  kind: "attribute" | "duration" | "end" | "name",
  attribute?: string,
): SortLevel {
  return kind === "attribute"
    ? { attribute: attribute ?? "", direction: "asc", kind }
    : { direction: "asc", kind };
}

/** A level as a query gives it, ascending unless said. */
function by(
  field: string,
  order: SortOrder = SortOrder.ASCENDING,
): SortLevelInput {
  return Object.assign(new SortLevelInput(), { field, order });
}

/** The service under test, with the real attribute service beside it. */
async function create(): Promise<{
  attributes: AttributesService;
  service: SortingService;
}> {
  const { instance, module } = await buildTestingModule(SortingService, {
    providers: PROVIDERS,
  });

  return { attributes: module.get(AttributesService), service: instance };
}

describe(SortingService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(SortingService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(SortingService);
  });

  describe("sanitize", () => {
    const catalog = createSeedCatalog();

    /** What a read with these attributes and grouping resolves `levels` against. */
    async function context(
      grouped: boolean,
      attributes: AttributeSpec[] = [],
    ): Promise<Parameters<SortingService["sanitize"]>[1]> {
      return {
        catalog,
        grouped,
        index: await createAttributeIndex(attributes),
      };
    }

    it("is no levels for no sort", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const read = await context(false);

      expect(service.sanitize(undefined, read)).toStrictEqual([]);
      expect(service.sanitize(null, read)).toStrictEqual([]);
    });

    it("reads group as the groups' own order, either way", async () => {
      expect.hasAssertions();

      const { service } = await create();

      expect(
        service.sanitize(
          [by("group"), by("group", SortOrder.DESCENDING)],
          await context(false),
        ),
      ).toStrictEqual([
        { direction: "asc", kind: "group" },
        { direction: "desc", kind: "group" },
      ]);
    });

    it("reads the reserved fields as name, count, duration, start and end", async () => {
      expect.hasAssertions();

      const { service } = await create();

      expect(
        service.sanitize(
          RESERVED_SORT_FIELDS.map((field) => by(field, SortOrder.DESCENDING)),
          await context(false),
        ),
      ).toStrictEqual(
        RESERVED_SORT_FIELDS.map((kind) => ({ direction: "desc", kind })),
      );
    });

    it("rejects a sort by a catalog metric, or by no field, ungrouped", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const read = await context(false);

      expect(() => service.sanitize([by("events")], read)).toThrow(
        /only a grouped read.*metric/u,
      );
      expect(() => service.sanitize([by("total-duration")], read)).toThrow(
        /grouped/u,
      );
      expect(() => service.sanitize([by("")], read)).toThrow("metric");
    });

    it("sorts groups by a catalog metric, an alias among them, and duration by the catalog's total", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const levels = service.sanitize(
        [
          by("events"),
          by("name"),
          by("total-duration"),
          by("duration", SortOrder.DESCENDING),
        ],
        await context(true),
      );

      expect(
        levels.map((level) => [
          level.direction,
          level.kind,
          level.kind === "metric" ? level.metric.slug : null,
        ]),
      ).toStrictEqual([
        ["asc", "metric", "events"],
        ["asc", "name", null],
        ["asc", "metric", "duration"],
        ["desc", "metric", "duration"],
      ]);
      await expect(
        context(true).then((read) => service.sanitize([by("bogus")], read)),
      ).rejects.toThrow(/Unknown metric/u);
    });

    it("rejects a sort by an attribute, or a root, the isSortable flag keeps out", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const read = await context(false, [HIDDEN]);

      expect(() => service.sanitize([by("hidden")], read)).toThrow(
        /hidden.*isSortable/u,
      );
    });

    it("rejects an unknown field, an attribute: prefix among them", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const read = await context(false, [HIDDEN]);

      expect(() => service.sanitize([by("BOGUS")], read)).toThrow("sort level");
      expect(() => service.sanitize([by("attribute:hidden")], read)).toThrow(
        /Unknown attribute "attribute:/u,
      );
    });

    it("keeps a sort by a sortable attribute, root or not, alongside other levels", async () => {
      expect.hasAssertions();

      const { service } = await create();

      expect(
        service.sanitize(
          [by("name"), by("sign"), by("group")],
          await context(true, [SIGN, HIDDEN]),
        ),
      ).toStrictEqual([
        asc("name"),
        asc("attribute", "sign"),
        { direction: "asc", kind: "group" },
      ]);
    });
  });

  describe("compilePlaces", () => {
    it("places each value of a sort's field in rank order, once", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createAttributeIndex([SIGN]);
      const level = asc("attribute", "sign");
      const { joined, places } = service.compilePlaces(
        [asc("name"), level, level],
        index,
        new EventsBinder(null),
      );

      expect([...places]).toStrictEqual([["sign", "place0"]]);
      expect(joined).toBe(
        " left join (select l.calendar_event_id, min(v.value) as place0 from links l join (values (cast('aries' as uuid), 0), (cast('taurus' as uuid), 1)) as v(attribute_id, value) on v.attribute_id = l.attribute_id group by 1) as p0 on p0.calendar_event_id = e.id",
      );
    });

    it("places nothing for a value or an unknown attribute", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createAttributeIndex([SIGN]);

      expect(
        service.compilePlaces(
          [asc("attribute", "aries"), asc("attribute", "nobody")],
          index,
          new EventsBinder(null),
        ),
      ).toStrictEqual({ joined: "", places: new Map() });
    });
  });
});
