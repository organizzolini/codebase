import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PlaceAxesService } from "./place-axes.service";

describe(PlaceAxesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PlaceAxesService);

    expect(instance).toBeInstanceOf(PlaceAxesService);
  });

  it("projects vectors onto an axis frame", async () => {
    const { instance } = await buildTestingModule(PlaceAxesService);

    const frame = instance.axisFrame([1, 0], [-1, 0]);

    if (frame === null) {
      throw new Error("Expected non-null axis frame");
    }

    expect(instance.coordinateOf([1, 0], frame)).toBeCloseTo(1);
    expect(instance.coordinateOf([-1, 0], frame)).toBeCloseTo(-1);

    expect(instance.summarize([-1, 1])).toMatchObject({
      maximum: 1,
      mean: 0,
      minimum: -1,
      spread: 1,
    });
  });
});
