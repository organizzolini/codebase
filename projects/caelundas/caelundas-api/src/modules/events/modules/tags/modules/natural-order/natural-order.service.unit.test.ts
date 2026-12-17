import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NaturalOrderService } from "./natural-order.service";

import type { RankedName } from "./natural-order.types";

/** A path of levels with no order of their own. */
function path(...names: string[]): RankedName[] {
  return names.map((name) => ({ name, rank: 0 }));
}

const service = new NaturalOrderService();

describe(NaturalOrderService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(NaturalOrderService);

    expect(instance).toBeInstanceOf(NaturalOrderService);
  });

  describe("compareText", () => {
    it("orders by code unit, negative, zero or positive", () => {
      expect(service.compareText("a", "b")).toBe(-1);
      expect(service.compareText("b", "a")).toBe(1);
      expect(service.compareText("a", "a")).toBe(0);
    });
  });

  describe("compareRankedPaths", () => {
    it("counts digits as numbers", () => {
      expect(
        [path("Harmonic 10"), path("Harmonic 2"), path("Harmonic 1")]
          .toSorted((left, right) => service.compareRankedPaths(left, right))
          .map(([level]) => level?.name),
      ).toStrictEqual(["Harmonic 1", "Harmonic 2", "Harmonic 10"]);
    });

    it("keeps a parent before the names beneath it, and them together", () => {
      expect(
        [path("A", "Harmonic 10"), path("A"), path("A", "Harmonic 2")]
          .toSorted((left, right) => service.compareRankedPaths(left, right))
          .map((levels) => levels.map(({ name }) => name).join(" / ")),
      ).toStrictEqual(["A", "A / Harmonic 2", "A / Harmonic 10"]);
    });

    it("puts siblings in their rank before their names", () => {
      expect(
        [
          [{ name: "Apple", rank: 2 }],
          [{ name: "Zebra", rank: 1 }],
          [{ name: "Mango", rank: 3 }],
        ]
          .toSorted((left, right) => service.compareRankedPaths(left, right))
          .map(([level]) => level?.name),
      ).toStrictEqual(["Zebra", "Apple", "Mango"]);
    });

    it("keeps a parent's rank over its children's", () => {
      expect(
        [
          [
            { name: "B", rank: 1 },
            { name: "x", rank: 1 },
          ],
          [
            { name: "A", rank: 2 },
            { name: "x", rank: 1 },
          ],
        ]
          .toSorted((left, right) => service.compareRankedPaths(left, right))
          .map(([level]) => level?.name),
      ).toStrictEqual(["B", "A"]);
    });

    it("finds equal paths equal", () => {
      expect(service.compareRankedPaths(path("Mars"), path("Mars"))).toBe(0);
    });

    it("puts a path after the parent it runs through", () => {
      expect(service.compareRankedPaths(path("A", "B"), path("A"))).toBe(1);
      expect(service.compareRankedPaths(path("A"), path("A", "B"))).toBe(-1);
    });
  });

  describe("compareNaturalPaths", () => {
    it("puts a path after its parent, before its next sibling, and equal paths even", () => {
      expect.hasAssertions();

      expect(service.compareNaturalPaths("A / B", "A")).toBe(1);
      expect(service.compareNaturalPaths("A", "A / B")).toBe(-1);
      expect(service.compareNaturalPaths("A / B", "A / B")).toBe(0);
      expect(service.compareNaturalPaths("A / 2", "A / 10")).toBeLessThan(0);
    });
  });

  describe("toRankedLevels", () => {
    it("reads each level beneath the root with its rank", () => {
      expect.hasAssertions();

      expect(
        service.toRankedLevels("00001:Root / 00002:Mars / 00010:Retro"),
      ).toStrictEqual([
        { name: "Mars", rank: 2 },
        { name: "Retro", rank: 10 },
      ]);
    });
  });
});
