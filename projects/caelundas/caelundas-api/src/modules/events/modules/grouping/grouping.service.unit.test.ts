import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  createAttributeIndex,
  createAttributes,
} from "../../../../../testing/attributes/attribute-index";
import { AttributesService } from "../../../attributes/attributes.service";

import { MAXIMUM_GROUP_LEVELS, NO_GROUP_RANK } from "./grouping.constants";
import { GroupingService } from "./grouping.service";

import type { AttributeSpec } from "../../../../../testing/attributes/attribute-index";
import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { EventGroupLevel } from "./grouping.types";

const service = new GroupingService(createMock<AttributesService>());

/** Builds GroupingService over a real AttributeIndex for sanitize tests. */
async function buildWithAttributes(
  roots: readonly AttributeSpec[],
): Promise<{ index: AttributeIndex; service: GroupingService }> {
  const { index, service: attributes } = await createAttributes(roots);

  return {
    index,
    service: new GroupingService(attributes),
  };
}

const ROOT = "0199b1a0-0000-7000-8000-000000000002";
const MARS = "0199b1a0-0000-7000-8000-000000000001";
const MARS_KEY = "body-mars";

/** The graph the attribute levels read: Body / Mars. */
const INDEX = createAttributeIndex([
  {
    children: [{ id: MARS, key: MARS_KEY, name: "Mars" }],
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
  return { attributes: [], field, ...rest };
}

describe(GroupingService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupingService, {
      mocks: [AttributesService],
    });

    expect(instance).toBeInstanceOf(GroupingService);
  });

  describe("naming a group key", () => {
    it("names the events a level finds no key for Other", async () => {
      expect.hasAssertions();

      const index = await INDEX;
      const other = { key: null, label: "Other", rank: NO_GROUP_RANK };

      expect(service.describe(level("month"), "", index)).toStrictEqual(other);
      expect(service.describe(undefined, "month-2026-03", index)).toStrictEqual(
        other,
      );
    });

    it("names a derived time key and ranks it by the key", async () => {
      expect.hasAssertions();

      const index = await INDEX;
      const labels: [string, string][] = [
        ["year-2026", "2026"],
        ["month-2026-03", "March 2026"],
        ["week-2026-03-29", "Week of March 29, 2026"],
        ["day-2026-03-31", "Tuesday, March 31, 2026"],
        ["decade-1990", "1990s"],
        ["end-decade-2000", "2000s"],
        ["century-1900", "1900s"],
        ["end-century-2000", "2000s"],
        ["decade-1995", "decade-1995"],
        ["century-1950", "century-1950"],
        ["end-hour-00", "12 AM"],
        ["hour-15", "3 PM"],
        ["weekday-4", "Thursday"],
        ["hour-99", "hour-99"],
        ["hour-9", "hour-9"],
        ["hour_noon", "hour_noon"],
        ["during_day-2026-03-31", "during_day-2026-03-31"],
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

    it("names an attribute with no node by its path's name", async () => {
      expect.hasAssertions();

      const index = await INDEX;

      expect(
        service.describe(
          level("attribute:", { attributes: [MARS] }),
          MARS_KEY,
          {
            ...index,
            nodes: new Map(),
          },
        ),
      ).toMatchObject({ key: MARS_KEY, label: "Mars" });
    });

    it("names an attribute key and ranks it by its path", async () => {
      expect.hasAssertions();

      const index = await INDEX;

      expect(
        service.describe(
          level("attribute:*", { attributes: [MARS] }),
          MARS_KEY,
          index,
        ),
      ).toStrictEqual({
        key: MARS_KEY,
        label: "Mars",
        rank: "00000:body_00000:mars",
      });
      expect(
        service.describe(level("attribute:*"), "nobody", index),
      ).toStrictEqual({
        key: "nobody",
        label: "nobody",
        rank: "nobody",
      });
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
          levels: [
            { field: "year" },
            { attributes: null, field: `attribute:${ROOT}` },
          ],
        }),
      ).toStrictEqual([
        { attributes: [], field: "year" },
        { attributes: [], field: `attribute:${ROOT}` },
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
  });

  describe("sanitize", () => {
    const BLOCKED = new Set(["header"]);

    it("reads no flag when there is nothing to clean", async () => {
      expect.hasAssertions();

      const { index, service: grouped } = await buildWithAttributes([]);

      expect(grouped.sanitize(index, undefined)).toStrictEqual({
        levels: undefined,
      });
      expect(grouped.sanitize(index, null)).toStrictEqual({ levels: null });
    });

    it("translates attribute keys to ids, keeping calendar fields, unknown keys, and groupable picks", async () => {
      expect.hasAssertions();

      const rootId = "0199b1a0-0000-7000-8000-000000000010";
      const keptId = "0199b1a0-0000-7000-8000-000000000011";
      const hiddenId = "0199b1a0-0000-7000-8000-000000000012";
      const { index, service: grouped } = await buildWithAttributes([
        {
          flags: { isGroupable: false },
          id: hiddenId,
          key: "no-group",
          name: "Hidden",
        },
        {
          children: [{ id: keptId, key: "root-kept", name: "Kept" }],
          id: rootId,
          key: "root",
          name: "Root",
        },
      ]);

      expect(
        grouped.sanitize(index, [
          { field: "attribute:*" },
          { field: "day" },
          {
            attributes: [
              "month-2026-03",
              "end-month-2026-04",
              "end_month",
              "during-day",
            ],
            field: "month",
          },
          {
            attributes: ["root-kept", "sign_nowhere"],
            field: "attribute:root",
          },
        ]),
      ).toStrictEqual({
        levels: [
          { field: "attribute:*" },
          { field: "day" },
          {
            attributes: ["month-2026-03", "end-month-2026-04", "", ""],
            field: "month",
          },
          { attributes: [keptId, ""], field: `attribute:${rootId}` },
        ],
      });
    });

    it("rejects a level naming an attribute the isGroupable flag keeps out, naming its key", async () => {
      expect.hasAssertions();

      const rootId = "0199b1a0-0000-7000-8000-000000000010";
      const keptId = "0199b1a0-0000-7000-8000-000000000011";
      const hiddenId = "0199b1a0-0000-7000-8000-000000000012";
      const { index, service: grouped } = await buildWithAttributes([
        {
          flags: { isGroupable: false },
          id: hiddenId,
          key: "no-group",
          name: "Hidden",
        },
        {
          children: [{ id: keptId, key: "root-kept", name: "Kept" }],
          id: rootId,
          key: "root",
          name: "Root",
        },
      ]);

      expect(() =>
        grouped.sanitize(index, [
          { attributes: ["root-kept"], field: "attribute:no-group" },
        ]),
      ).toThrow(/no-group.*isGroupable/u);
      expect(() =>
        grouped.sanitize(index, [
          { attributes: ["no-group", "root-kept"], field: "attribute:*" },
        ]),
      ).toThrow(/no-group.*isGroupable/u);
      // A field is picked by its own flag, not by its values'.
      expect(() =>
        grouped.sanitize(index, [
          { attributes: ["no-group"], field: "attribute:root" },
        ]),
      ).not.toThrow();
    });

    it("resolves stored attributes starting with a time prefix before checking time entries", async () => {
      expect.hasAssertions();

      const blockedSolsticeId = "0199b1a0-0000-7000-8000-000000000020";
      const allowedSolsticeId = "0199b1a0-0000-7000-8000-000000000021";
      const { index: blockedIndex, service: blockedService } =
        await buildWithAttributes([
          {
            flags: { isGroupable: false },
            id: blockedSolsticeId,
            key: "day-solstice",
            name: "Day Solstice",
          },
        ]);
      const { index: allowedIndex, service: allowedService } =
        await buildWithAttributes([
          {
            flags: { isGroupable: true },
            id: allowedSolsticeId,
            key: "day-solstice",
            name: "Day Solstice",
          },
        ]);

      expect(() =>
        blockedService.sanitize(blockedIndex, [
          { attributes: ["day-solstice"], field: "attribute:*" },
        ]),
      ).toThrow(/day-solstice.*isGroupable/u);
      expect(
        allowedService.sanitize(allowedIndex, [
          { attributes: ["day-solstice"], field: "attribute:*" },
        ]).levels,
      ).toStrictEqual([
        { attributes: [allowedSolsticeId], field: "attribute:*" },
      ]);
    });

    it("checks single levels and lists via keepLevel and sanitizeLevels", () => {
      expect.hasAssertions();

      expect(() =>
        service.keepLevel({ field: "attribute:header" }, BLOCKED),
      ).toThrow(/header.*isGroupable/u);
      expect(() =>
        service.keepLevel(
          { attributes: ["header", "leaf"], field: "attribute:*" },
          BLOCKED,
        ),
      ).toThrow(/header.*isGroupable/u);
      expect(service.keepLevel(null, BLOCKED)).toBeUndefined();
      expect(service.keepLevel({ field: "day" }, BLOCKED)).toStrictEqual({
        field: "day",
      });
      expect(service.sanitizeLevels(null, BLOCKED)).toBeNull();
      expect(service.sanitizeLevels(undefined, BLOCKED)).toBeUndefined();
      expect(
        service.sanitizeLevels([{ field: "day" }], new Set()),
      ).toStrictEqual([{ field: "day" }]);
      expect(() =>
        service.sanitizeLevels(
          [{ field: "day" }, { field: "attribute:header" }],
          BLOCKED,
        ),
      ).toThrow(/header.*isGroupable/u);
    });
  });
});
