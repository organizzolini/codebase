import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createTagIndex,
  createTags,
} from "../../../../../testing/tags/tag-index";
import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../tags/tags.service";

import { MAXIMUM_GROUP_LEVELS, NO_GROUP_RANK } from "./grouping.constants";
import { GroupingService } from "./grouping.service";
import { GroupingPeriodsService } from "./modules/grouping-periods/grouping-periods.service";

import type { TagSpec } from "../../../../../testing/tags/tag-index";
import type { TagIndex } from "../../../tags/tags.types";
import type { EventGroupLevel } from "./grouping.types";

const naturalOrder = new NaturalOrderService();
const periods = new GroupingPeriodsService();
const service = new GroupingService(
  naturalOrder,
  periods,
  createMock<TagsService>(),
);

/** Builds GroupingService over a real TagIndex for sanitize tests. */
async function buildWithTags(
  roots: readonly TagSpec[],
): Promise<{ index: TagIndex; service: GroupingService }> {
  const { index, service: tags } = await createTags(roots);

  return {
    index,
    service: new GroupingService(naturalOrder, periods, tags),
  };
}

const ROOT = "0199b1a0-0000-7000-8000-000000000002";
const PLANET = "0199b1a0-0000-7000-8000-000000000003";
const MARS = "0199b1a0-0000-7000-8000-000000000001";
const RETROGRADE = "0199b1a0-0000-7000-8000-000000000004";
const PLANET_KEY = "body_planet";
const MARS_KEY = "body_planet_mars";

/** The graph the tag levels read: Planet / Mars / Retrograde. */
const INDEX = createTagIndex([
  {
    children: [
      {
        children: [
          {
            children: [
              {
                id: RETROGRADE,
                key: "body_planet_mars_retrograde",
                name: "Retrograde",
              },
            ],
            id: MARS,
            key: MARS_KEY,
            name: "Mars",
          },
        ],
        id: PLANET,
        key: PLANET_KEY,
        name: "Planet",
      },
    ],
    id: ROOT,
    key: "body",
    name: "Body",
  },
]);

/** One level with the optional parts defaulted. */
function level(
  field: string,
  rest: Partial<EventGroupLevel> = {},
): EventGroupLevel {
  return { field, tags: [], ...rest };
}

describe(GroupingService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupingService, {
      mocks: [TagsService],
      providers: [GroupingPeriodsService, NaturalOrderService],
    });

    expect(instance).toBeInstanceOf(GroupingService);
  });

  describe("naming a group key", () => {
    it("names the events a level finds no key for Other", async () => {
      expect.hasAssertions();

      const index = await INDEX;
      const other = { key: null, label: "Other", rank: NO_GROUP_RANK };

      expect(service.describe(level("month"), "", index)).toStrictEqual(other);
      expect(service.describe(undefined, "month_2026_03", index)).toStrictEqual(
        other,
      );
    });

    it("names a derived time key and ranks it by the key", async () => {
      expect.hasAssertions();

      const index = await INDEX;
      const labels: [string, string][] = [
        ["year_2026", "2026"],
        ["month_2026_03", "March 2026"],
        ["week_2026_03_29", "Week of March 29, 2026"],
        ["during_day_2026_03_31", "Tuesday, March 31, 2026"],
        ["end_hour_00", "12 AM"],
        ["hour_15", "3 PM"],
        ["weekday_4", "Thursday"],
        ["duration_weeks", "weeks"],
        ["hour_99", "hour_99"],
        ["hour_noon", "hour_noon"],
        ["during_hour_09", "during_hour_09"],
        ["plain", "plain"],
      ];

      for (const [key, label] of labels) {
        expect(service.describe(level("month"), key, index)).toStrictEqual({
          key,
          label,
          rank: key,
        });
      }
    });

    it("names a tag with no node by its path's name", async () => {
      expect.hasAssertions();

      const index = await INDEX;

      expect(
        service.describe(level("tag:", { tags: [MARS] }), MARS_KEY, {
          ...index,
          nodes: new Map(),
        }),
      ).toMatchObject({ key: MARS_KEY, label: "Mars" });
    });

    it("names a tag key by the path the level places it on", async () => {
      expect.hasAssertions();

      const index = await INDEX;
      const levels = [
        level(`tag:${ROOT}`, { depth: 2 }),
        level("tag:", { parent: PLANET }),
        level("tag:", { tags: [MARS] }),
      ];

      for (const grouping of levels) {
        expect(service.describe(grouping, MARS_KEY, index)).toMatchObject({
          key: MARS_KEY,
          label: index.nodes.get(MARS)?.label,
        });
      }

      // Without a depth, a root level places only its direct children.
      expect(
        service.describe(level(`tag:${ROOT}`), MARS_KEY, index),
      ).toMatchObject({ key: MARS_KEY, rank: MARS_KEY });
      expect(
        service.describe(level(`tag:${ROOT}`), "nobody", index),
      ).toStrictEqual({ key: "nobody", label: "nobody", rank: "nobody" });
    });
  });

  describe("parse", () => {
    it("answers no levels for no grouping and no color", () => {
      expect.hasAssertions();

      expect(service.parse(null)).toStrictEqual([]);
      expect(service.parse(undefined)).toStrictEqual([]);
    });

    it("fills the optional parts of each grouping level", () => {
      expect.hasAssertions();

      expect(
        service.parse({
          levels: [{ field: "year" }, { depth: 2, field: `tag:${ROOT}` }],
        }),
      ).toStrictEqual([
        { field: "year", tags: [] },
        { depth: 2, field: `tag:${ROOT}`, tags: [] },
      ]);
    });

    it("allows up to the most levels of grouping and rejects more", () => {
      expect.hasAssertions();

      const most = Array.from({ length: MAXIMUM_GROUP_LEVELS }, () => ({
        field: "year",
      }));

      expect(service.parse({ levels: most })).toHaveLength(
        MAXIMUM_GROUP_LEVELS,
      );
      expect(() =>
        service.parse({ levels: [...most, { field: "hour" }] }),
      ).toThrow("too_big");
    });

    it("refuses a depth beyond the deepest a grouping may reach", () => {
      expect.hasAssertions();

      expect(() =>
        service.parse({ levels: [{ depth: 17, field: `tag:${ROOT}` }] }),
      ).toThrow("depth");
      expect(() =>
        service.parse({ levels: [{ depth: 0, field: `tag:${ROOT}` }] }),
      ).toThrow("depth");
    });
  });

  describe("sanitize", () => {
    const BLOCKED = new Set(["header"]);

    it("reads no flag when there is nothing to clean", async () => {
      expect.hasAssertions();

      const { index, service: grouped } = await buildWithTags([]);

      expect(grouped.sanitize(index, undefined)).toStrictEqual({
        levels: undefined,
      });
      expect(grouped.sanitize(index, null)).toStrictEqual({ levels: null });
    });

    it("translates tag keys to ids, keeping calendar fields, unknown keys, and groupable picks", async () => {
      expect.hasAssertions();

      const rootId = "0199b1a0-0000-7000-8000-000000000010";
      const keptId = "0199b1a0-0000-7000-8000-000000000011";
      const hiddenId = "0199b1a0-0000-7000-8000-000000000012";
      const { index, service: grouped } = await buildWithTags([
        {
          flags: { isGroupable: false },
          id: hiddenId,
          key: "no-group",
          name: "Hidden",
        },
        {
          children: [{ id: keptId, key: "root_kept", name: "Kept" }],
          id: rootId,
          key: "root",
          name: "Root",
        },
      ]);

      expect(
        grouped.sanitize(index, [
          { field: "tag:root", parent: "root_kept" },
          { field: "tag:root", parent: "sign_zodiac_nowhere" },
          { depth: 2, field: "tag:*" },
          { field: "day" },
          {
            field: "month",
            tags: [
              "month_2026_03",
              "end_month_2026_04",
              "end-month",
              "during-day",
            ],
          },
          { field: "tag:root", tags: ["root_kept", "sign_zodiac_nowhere"] },
          { field: "tag:no-group", tags: ["root_kept"] },
        ]),
      ).toStrictEqual({
        levels: [
          { field: `tag:${rootId}`, parent: keptId },
          { field: `tag:${rootId}`, parent: "" },
          { depth: 2, field: "tag:*" },
          { field: "day" },
          {
            field: "month",
            tags: [
              "month_2026_03",
              "end_month_2026_04",
              "end-month",
              "during-day",
            ],
          },
          { field: `tag:${rootId}`, tags: [keptId, ""] },
          { field: `tag:${hiddenId}`, tags: [keptId] },
        ],
      });
    });

    it("rejects a level naming a tag the isGroupable flag keeps out, naming its key", async () => {
      expect.hasAssertions();

      const rootId = "0199b1a0-0000-7000-8000-000000000010";
      const keptId = "0199b1a0-0000-7000-8000-000000000011";
      const hiddenId = "0199b1a0-0000-7000-8000-000000000012";
      const { index, service: grouped } = await buildWithTags([
        {
          flags: { isGroupable: false },
          id: hiddenId,
          key: "no-group",
          name: "Hidden",
        },
        {
          children: [{ id: keptId, key: "root_kept", name: "Kept" }],
          id: rootId,
          key: "root",
          name: "Root",
        },
      ]);

      expect(() =>
        grouped.sanitize(index, [{ field: "tag:no-group" }]),
      ).toThrow(/no-group.*isGroupable/u);
      expect(() =>
        grouped.sanitize(index, [{ field: "tag:root", parent: "no-group" }]),
      ).toThrow(/no-group.*isGroupable/u);
      expect(() =>
        grouped.sanitize(index, [
          { field: "tag:root", tags: ["no-group", "root_kept"] },
        ]),
      ).toThrow(/no-group.*isGroupable/u);
    });

    it("resolves stored tags starting with a time prefix before checking time entries", async () => {
      expect.hasAssertions();

      const blockedSolsticeId = "0199b1a0-0000-7000-8000-000000000020";
      const allowedSolsticeId = "0199b1a0-0000-7000-8000-000000000021";
      const { index: blockedIndex, service: blockedService } =
        await buildWithTags([
          {
            flags: { isGroupable: false },
            id: blockedSolsticeId,
            key: "day_solstice",
            name: "Day Solstice",
          },
        ]);
      const { index: allowedIndex, service: allowedService } =
        await buildWithTags([
          {
            flags: { isGroupable: true },
            id: allowedSolsticeId,
            key: "day_solstice",
            name: "Day Solstice",
          },
        ]);

      expect(() =>
        blockedService.sanitize(blockedIndex, [
          { field: "tag:*", tags: ["day_solstice"] },
        ]),
      ).toThrow(/day_solstice.*isGroupable/u);
      expect(
        allowedService.sanitize(allowedIndex, [
          { field: "tag:*", tags: ["day_solstice"] },
        ]).levels,
      ).toStrictEqual([{ field: "tag:*", tags: [allowedSolsticeId] }]);
    });

    it("checks single levels and lists via keepLevel and sanitizeLevels", () => {
      expect.hasAssertions();

      expect(() =>
        service.keepLevel({ field: "tag:root", parent: "header" }, BLOCKED),
      ).toThrow(/header.*isGroupable/u);
      expect(() => service.keepLevel({ field: "tag:header" }, BLOCKED)).toThrow(
        /header.*isGroupable/u,
      );
      expect(() =>
        service.keepLevel(
          { field: "tag:root", tags: ["header", "leaf"] },
          BLOCKED,
        ),
      ).toThrow(/header.*isGroupable/u);
      expect(service.keepLevel(null, BLOCKED)).toBeUndefined();
      expect(
        service.keepLevel({ field: "tag:header", tags: ["leaf"] }, BLOCKED),
      ).toStrictEqual({ field: "tag:header", tags: ["leaf"] });
      expect(service.keepLevel({ field: "day" }, BLOCKED)).toStrictEqual({
        field: "day",
      });
      expect(
        service.keepLevel(
          { depth: 2, field: "tag:root", parent: "leaf", tags: ["leaf"] },
          BLOCKED,
        ),
      ).toStrictEqual({
        depth: 2,
        field: "tag:root",
        parent: "leaf",
        tags: ["leaf"],
      });
      expect(service.sanitizeLevels(null, BLOCKED)).toBeNull();
      expect(service.sanitizeLevels(undefined, BLOCKED)).toBeUndefined();
      expect(
        service.sanitizeLevels([{ field: "day" }], new Set()),
      ).toStrictEqual([{ field: "day" }]);
      expect(() =>
        service.sanitizeLevels(
          [{ field: "day" }, { field: "tag:root", parent: "header" }],
          BLOCKED,
        ),
      ).toThrow(/header.*isGroupable/u);
    });
  });
});
