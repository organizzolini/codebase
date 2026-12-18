import { describe, expect, it } from "vitest";

import { DailyQuotaExhaustedError } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SelectShownService } from "./select-shown.service";

describe(SelectShownService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SelectShownService);

    expect(instance).toBeInstanceOf(SelectShownService);
  });

  it("ranks and formats candidate selections", async () => {
    const { instance } = await buildTestingModule(SelectShownService);

    expect(instance.hasQuotaCause(new DailyQuotaExhaustedError(1))).toBe(true);
    expect(
      instance.failureNote(
        { failed: "Failed", quota: "Quota" },
        new Error("boom"),
      ),
    ).toBe("Failed: boom");
    expect(instance.matchNotes({ affixes: [], roots: [] }, 1)).toHaveLength(3);
    expect(instance.partsKeyOf([], [])).toBe("");
    expect(instance.readingsOf([], [], [])).toStrictEqual([]);
    expect(
      instance.rankAndSelect([], [], { includeDictionary: false, limit: 5 }),
    ).toStrictEqual({ blocked: [], eligible: [], shown: [] });
    expect(instance.toCandidates([], undefined)).toStrictEqual([]);
    expect(instance.verdictNotes([])).toStrictEqual([]);
    expect(
      instance.emptyResult(
        {
          description: "not fair",
          includeDictionary: false,
          language: "en",
          limit: 5,
        },
        "none-left",
      ),
    ).toMatchObject({ candidates: [], reason: "none-left" });
  });
});
