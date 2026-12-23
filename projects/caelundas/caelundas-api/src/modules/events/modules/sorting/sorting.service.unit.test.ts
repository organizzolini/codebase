import { describe, expect, it } from "vitest";

import { SortLevelInput, SortOrder } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createMeasuresService,
  createSeedCatalog,
} from "../../../../../testing/metrics/metric-catalog";
import {
  createTagIndex,
  TAGS_PROVIDERS,
} from "../../../../../testing/tags/tag-index";
import { toDurationSql } from "../../../filtering/modules/event-filter-sql/event-filter-sql.constants";
import { MeasuresService } from "../../../metrics/modules/measures/measures.service";
import { TagsService } from "../../../tags/tags.service";

import { RESERVED_SORT_FIELDS } from "./sorting.constants";
import { SortingService } from "./sorting.service";

import type { TagSpec } from "../../../../../testing/tags/tag-index";
import type { EventFacetEntity } from "../../../tags/modules/facets/event-facet.entities";
import type { OrderKey, SortLevel } from "./sorting.types";

const SIGN: TagSpec = {
  children: [
    {
      children: [
        { id: "element", name: "Element", rank: 1 },
        { id: "polarity", name: "Polarity", rank: 2 },
      ],
      id: "zodiac",
      name: "Zodiac",
      rank: 1,
    },
  ],
  id: "sign",
  name: "Sign",
  rank: 1,
};
const HIDDEN: TagSpec = {
  flags: { isSortable: false },
  id: "0199b1a0-0000-7000-8000-000000000099",
  key: "hidden",
  name: "Hidden",
  rank: 2,
};
const FACETS = [
  {
    id: "planet",
    name: "Planet",
    slug: "planet",
    values: [
      { id: "mars", path: "mars" },
      { id: "venus", path: "venus" },
    ],
  },
] as unknown as EventFacetEntity[];

const PROVIDERS = [
  ...TAGS_PROVIDERS,
  { provide: MeasuresService, useValue: createMeasuresService() },
];

/** A level as resolved, ascending. */
function asc(kind: "duration" | "end" | "name", tag?: undefined): SortLevel;
function asc(kind: "tag", tag: string): SortLevel;
function asc(
  kind: "duration" | "end" | "name" | "tag",
  tag?: string,
): SortLevel {
  return kind === "tag"
    ? { direction: "asc", kind, tag: tag ?? "" }
    : { direction: "asc", kind };
}

/** A level as a query gives it, ascending unless said. */
function by(
  field: string,
  order: SortOrder = SortOrder.ASCENDING,
): SortLevelInput {
  return Object.assign(new SortLevelInput(), { field, order });
}

/** The service under test, with the real tag service beside it. */
async function create(): Promise<{
  service: SortingService;
  tags: TagsService;
}> {
  const { instance, module } = await buildTestingModule(SortingService, {
    providers: PROVIDERS,
  });

  return { service: instance, tags: module.get(TagsService) };
}

/** A descending level, as resolved. */
function desc(kind: "count" | "name" | "start"): SortLevel;
function desc(kind: "tag", tag: string): SortLevel;
function desc(
  kind: "count" | "name" | "start" | "tag",
  tag?: string,
): SortLevel {
  return kind === "tag"
    ? { direction: "desc", kind, tag: tag ?? "" }
    : { direction: "desc", kind };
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

    /** What a read with these tags and grouping resolves `levels` against. */
    async function context(
      grouped: boolean,
      tags: TagSpec[] = [],
    ): Promise<Parameters<SortingService["sanitize"]>[1]> {
      return { catalog, grouped, index: await createTagIndex(tags) };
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

    it("rejects a sort by a tag, or a root, the isSortable flag keeps out", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const read = await context(false, [HIDDEN]);

      expect(() => service.sanitize([by("hidden")], read)).toThrow(
        /hidden.*isSortable/u,
      );
    });

    it("rejects an unknown field, a tag: prefix among them", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const read = await context(false, [HIDDEN]);

      expect(() => service.sanitize([by("BOGUS")], read)).toThrow("sort level");
      expect(() => service.sanitize([by("tag:hidden")], read)).toThrow(
        /Unknown tag "tag:/u,
      );
    });

    it("keeps a sort by a sortable tag, root or not, alongside other levels", async () => {
      expect.hasAssertions();

      const { service } = await create();

      expect(
        service.sanitize(
          [by("name"), by("sign"), by("group")],
          await context(true, [SIGN, HIDDEN]),
        ),
      ).toStrictEqual([
        asc("name"),
        asc("tag", "sign"),
        { direction: "asc", kind: "group" },
      ]);
    });
  });

  describe("rank", () => {
    it("places each tag in tree order and prefixes the paths beneath a root and a tag", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const ranks = service.rank(FACETS);

      expect(service.rank([]).ranks.size).toBe(0);
      expect(ranks.ranks.get("mars")).toBe(0);
      expect(ranks.ranks.get("venus")).toBe(1);
      expect(ranks.prefixes.get("planet")).toBe("planet_");
      expect(ranks.prefixes.get("venus")).toBe("planet_venus_");
    });
  });

  describe("compileOrder", () => {
    /** The order of events `levels` compile to. */
    async function compile(levels: SortLevel[]): Promise<OrderKey[]> {
      const { service } = await create();

      return service.compileOrder(levels, new Map([["sign", "p0"]]));
    }

    it("orders by start, end and duration, leaving group keys out", async () => {
      expect.hasAssertions();

      await expect(
        compile([desc("start"), asc("end"), asc("duration"), desc("count")]),
      ).resolves.toStrictEqual([
        { direction: "desc", expression: "m.start" },
        { direction: "asc", expression: 'm."end"' },
        {
          direction: "asc",
          expression: toDurationSql("m"),
        },
      ]);
    });

    it("orders by the name column itself", async () => {
      expect.hasAssertions();

      await expect(compile([desc("name")])).resolves.toStrictEqual([
        { direction: "desc", expression: "m.name" },
      ]);
    });

    it("orders by a tag's placed column, none last", async () => {
      expect.hasAssertions();

      await expect(compile([desc("tag", "sign")])).resolves.toStrictEqual([
        { direction: "desc", expression: "coalesce(p.p0, 9007199254740991)" },
      ]);
    });

    it("leaves out a tag with no places", async () => {
      expect.hasAssertions();

      await expect(
        compile([asc("tag", "nobody"), asc("tag", "")]),
      ).resolves.toStrictEqual([]);
    });
  });

  describe("listPlaces", () => {
    it("gives each tag the lowest place of its paths beneath the sort's tag", async () => {
      expect.hasAssertions();

      const { service } = await create();
      const index = await createTagIndex([
        {
          children: [
            { id: "mars", name: "Mars" },
            { id: "venus", name: "Venus" },
          ],
          id: "planet",
          name: "Planet",
        },
      ]);
      const ranks = service.rank(FACETS);
      const keys = new Map(
        ["mars", "venus"].map((id, place) => [
          index.keyById.get(id) ?? "",
          place,
        ]),
      );
      const places = service.listPlaces("planet", index, {
        ...ranks,
        ranks: keys,
      });

      expect(places).toStrictEqual([
        ["mars", 0],
        ["venus", 1],
      ]);
      expect(service.listPlaces("nobody", index, ranks)).toStrictEqual([]);
      // Tags the ranks do not hold come after every one they do.
      expect(
        service.listPlaces("planet", index, { ...ranks, ranks: new Map() }),
      ).toStrictEqual([
        ["mars", Number.MAX_SAFE_INTEGER],
        ["venus", Number.MAX_SAFE_INTEGER],
      ]);
    });
  });
});
