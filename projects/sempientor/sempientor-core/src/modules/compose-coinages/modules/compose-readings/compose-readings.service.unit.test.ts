import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ComposeReadingsService } from "./compose-readings.service";

describe(ComposeReadingsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ComposeReadingsService);

    expect(instance).toBeInstanceOf(ComposeReadingsService);
  });

  it("composes readings and orders reading parts", async () => {
    const { instance } = await buildTestingModule(ComposeReadingsService);

    const sense = {
      form: "un",
      kind: "prefix",
      morphemeId: "m-un",
      position: 0,
      selects: ["adj"],
      senseId: "s-un",
    };
    const base = {
      form: "fair",
      morphemeId: "m-fair",
      partsOfSpeech: ["adj"],
    };
    const composed = instance.composeReadings(sense, [base], 10);

    expect(composed.truncated).toBe(false);
    expect(composed.readings[0]).toMatchObject({
      breaksSpelling: false,
      form: "unfair",
      matches: true,
    });
    expect(instance.readingParts({ base, sense })).toStrictEqual([
      { morphemeId: "m-un", senseId: "s-un" },
      { morphemeId: "m-fair", senseId: null },
    ]);
  });
});
