import { beforeAll, describe, expect, it } from "vitest";

import {
  CodeModule,
  CodeService,
  DrawingModule,
} from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  ATTRIBUTE_KEYS,
  BOOLEAN_ATTRIBUTE_KEYS,
  LETTER_ATTRIBUTE_KEYS,
  NUMERIC_ATTRIBUTE_KEYS,
} from "../../../attributes/attributes.constants";
import { AttributesModule } from "../../../attributes/attributes.module";
import { AttributesService } from "../../../attributes/attributes.service";

import { DrawRecordService } from "./draw-record.service";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";

// 🧪 Tests

/**
 * Drives the record builder through the real pipeline rather than through
 * mocks of it, because a row is the whole of what this produces and a
 * mocked collaborator would only assert that this service forwards calls.
 */
/** What the class under test is built with. */
const MODULE_OPTIONS: TestingModuleOptions = {
  imports: [AttributesModule, CodeModule, DrawingModule],
};

describe(DrawRecordService, () => {
  let service: DrawRecordService;
  let codeService: CodeService;
  let attributesService: AttributesService;

  beforeAll(async () => {
    const built = await buildTestingModule(DrawRecordService, MODULE_OPTIONS);

    service = built.instance;
    codeService = built.module.get(CodeService);
    attributesService = built.module.get(AttributesService);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      DrawRecordService,
      MODULE_OPTIONS,
    );

    expect(instance).toBeInstanceOf(DrawRecordService);
  });

  describe("record", () => {
    it("derives every field of a row from the Code alone", () => {
      const record = service.record("4488", { columns: 2, rows: 2 }, false);

      expect(record).toMatchObject({
        attributes: {
          bettiNumber0Count: 1,
          density: 1,
          edgeCount: 1,
          endsAreLatticeNeighbors: true,
          endsOnBorderRules: true,
          freeEndCount: 2,
          inkPointCount: 2,
          isBars: true,
          isReducible: true,
          isSingleArc: true,
          longestVerticalRunLength: 1,
        },
        code: "02x02y4488",
        columns: 2,
        isHardcoded: false,
        lattice: "4488",
        repeats: 1,
        rows: 2,
      });
      expect(record.attributes).not.toHaveProperty("crossCount");
      expect(record.attributes).not.toHaveProperty("isDots");
      expect(record).not.toHaveProperty("pitch");
      expect(ATTRIBUTE_KEYS.filter((key) => key in record)).toStrictEqual([]);
    });

    it("stores every attribute of the computed record in the map, a missing key reading as zero or false", () => {
      const code = "2335635cc29ca339";
      const record = service.record(code, { columns: 4, rows: 4 }, true);
      const canonical = codeService.parse(record.code);
      const expected = attributesService.compute(canonical);

      expect(
        NUMERIC_ATTRIBUTE_KEYS.map((key) => [key, record.attributes[key] ?? 0]),
      ).toStrictEqual(
        NUMERIC_ATTRIBUTE_KEYS.map((key) => [key, expected[key]]),
      );
      expect(
        BOOLEAN_ATTRIBUTE_KEYS.map((key) => [
          key,
          record.attributes[key] === true,
        ]),
      ).toStrictEqual(
        BOOLEAN_ATTRIBUTE_KEYS.map((key) => [key, expected[key]]),
      );
      expect(record.attributes["isReducible"] === true).toBe(
        attributesService.isReducible(canonical),
      );
    });

    it("stores no zero in the map, so every letter it lacks is left out", () => {
      const record = service.record("03x03y650ed0880");

      expect(record.attributes["aSoutheastLatinCount"]).toBe(1);
      expect(
        Object.values(record.attributes).filter((value) => value === 0),
      ).toStrictEqual([]);
      expect(
        LETTER_ATTRIBUTE_KEYS.filter((key) => key in record.attributes).length,
      ).toBeLessThan(LETTER_ATTRIBUTE_KEYS.length);
    });

    it("records the pattern attributes a Code's structure earns", () => {
      const record = service.record(
        "2335635cc29ca339",
        { columns: 4, rows: 4 },
        true,
      );

      expect(record.attributes["isBoxes"]).toBe(true);
      expect(record.attributes).not.toHaveProperty("crossCount");
      expect(record.attributes).not.toHaveProperty("forkCount");

      const waterfallRecord = service.record(
        "255aa1",
        { columns: 2, rows: 3 },
        true,
      );

      expect(waterfallRecord.attributes["isWaterfalls"]).toBe(true);

      const wideWaterfallRecord = service.record(
        "23531a",
        { columns: 3, rows: 2 },
        true,
      );

      expect(wideWaterfallRecord.attributes["isWaterfalls"]).toBe(true);
    });

    it("records whether it is hardcoded as it was told rather than deriving it, since where a Code came from is no property of the Code", () => {
      expect(
        service.record("00", { columns: 1, rows: 2 }, true).isHardcoded,
      ).toBe(true);
      expect(
        service.record("00", { columns: 1, rows: 2 }, false).isHardcoded,
      ).toBe(false);
    });

    it("refuses a Code whose length disagrees with the shape it was named at", () => {
      expect(() =>
        service.record("00", { columns: 2, rows: 2 }, false),
      ).toThrow(/need 4/u);
    });
  });
});
