import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldColorsService } from "./skyfield-colors.service";

describe(SkyfieldColorsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldColorsService);

    expect(instance).toBeInstanceOf(SkyfieldColorsService);
  });

  it.each([
    ["the hot end for anything bluer", -3, "#9bb0ff"],
    ["a color between two stops", 0.2, "#e1e7ff"],
    ["one color for indexes a tenth apart at most", 0.24, "#e1e7ff"],
    ["the last stretch", 1.6, "#ffb270"],
    ["the cool end for anything redder", 9, "#ff9a55"],
  ])("gives %s", async (_, colorIndex, color) => {
    const { instance } = await buildTestingModule(SkyfieldColorsService);

    expect(instance.colorFromIndex(colorIndex)).toBe(color);
  });
});
