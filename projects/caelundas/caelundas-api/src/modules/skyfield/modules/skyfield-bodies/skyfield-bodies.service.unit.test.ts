import fs from "node:fs";

import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldBodiesService } from "./skyfield-bodies.service";

describe(SkyfieldBodiesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldBodiesService);

    expect(instance).toBeInstanceOf(SkyfieldBodiesService);
  });

  it("computes positions for luminaries, planets, asteroids, and lunar points", async () => {
    const { instance } = await buildTestingModule(SkyfieldBodiesService);
    const time = new Date("2026-12-19T12:00:00.000Z");

    expect(instance.compute(time, [])).toStrictEqual([]);

    const all = instance.compute(time, ["all"]);
    const bySlug = new Map(all.map((body) => [body.slug, body]));

    expect(bySlug.get("sun")?.signName).toBe("Sagittarius");
    expect(bySlug.get("moon")).toBeDefined();
    expect(bySlug.get("pluto")?.signName).toBe("Aquarius");
    expect(bySlug.get("chiron")).toBeDefined();
    expect(bySlug.get("ceres")).toBeDefined();
    expect(bySlug.get("lilith")).toBeDefined();
    expect(bySlug.get("lunar_apogee")).toBeDefined();
    expect(bySlug.get("lunar_perigee")).toBeDefined();

    const north = bySlug.get("north_lunar_node");
    const south = bySlug.get("south_lunar_node");

    expect(north).toBeDefined();
    expect(south).toBeDefined();
    expect(
      ((south?.eclipticLongitudeDegrees ?? 0) -
        (north?.eclipticLongitudeDegrees ?? 0) +
        360) %
        360,
    ).toBeCloseTo(180, 2);

    const subset = instance.compute(time, ["sun", "unknown_body"]);

    expect(subset.map((body) => body.slug)).toStrictEqual(["sun"]);

    // Falls back cleanly to built-in Moshier ephemeris when .se1 files are absent
    const existsSpy = vi.spyOn(fs, "existsSync").mockReturnValue(false);
    const { instance: moshier } = await buildTestingModule(
      SkyfieldBodiesService,
    );

    existsSpy.mockRestore();

    expect(
      moshier.compute(time, ["sun", "moon", "chiron"]).map((body) => body.slug),
    ).toStrictEqual(["sun", "moon", "chiron"]);

    // Handles out-of-ephemeris-range years gracefully without throwing
    expect(
      moshier.compute(new Date(Date.UTC(50_000, 0, 1)), [
        "chiron",
        "lunar_apogee",
        "south_lunar_node",
      ]),
    ).toStrictEqual([]);
  });
});
