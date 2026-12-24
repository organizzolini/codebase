import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NaturalOrderService } from "./natural-order.service";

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

  describe("compareRanked", () => {
    it("counts digits as numbers", () => {
      expect(
        ["harmonic-10", "harmonic-2", "harmonic-1"]
          .map((slug) => ({ rank: 0, slug }))
          .toSorted((left, right) => service.compareRanked(left, right))
          .map(({ slug }) => slug),
      ).toStrictEqual(["harmonic-1", "harmonic-2", "harmonic-10"]);
    });

    it("puts siblings in their rank before their slugs", () => {
      expect(
        [
          { rank: 2, slug: "apple" },
          { rank: 1, slug: "zebra" },
          { rank: 3, slug: "mango" },
        ]
          .toSorted((left, right) => service.compareRanked(left, right))
          .map(({ slug }) => slug),
      ).toStrictEqual(["zebra", "apple", "mango"]);
    });
  });

  describe("compareNaturalPaths", () => {
    it("puts a path after its parent, before its next sibling, and equal paths even", () => {
      expect.hasAssertions();

      expect(service.compareNaturalPaths("a_b", "a")).toBe(1);
      expect(service.compareNaturalPaths("a", "a_b")).toBe(-1);
      expect(service.compareNaturalPaths("a_b", "a_b")).toBe(0);
      expect(service.compareNaturalPaths("a_2", "a_10")).toBeLessThan(0);
    });
  });
});
