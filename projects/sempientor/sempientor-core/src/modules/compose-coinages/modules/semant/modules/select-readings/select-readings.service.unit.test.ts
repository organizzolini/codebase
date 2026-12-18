import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SelectReadingsService } from "./select-readings.service";

describe(SelectReadingsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SelectReadingsService);

    expect(instance).toBeInstanceOf(SelectReadingsService);
  });

  it("groups dictionary senses and selects readings", async () => {
    const { instance } = await buildTestingModule(SelectReadingsService);

    expect(
      instance.isConfigurationFailure(
        new Error('Configuration key "OPENROUTER_API_KEY" does not exist'),
      ),
    ).toBe(true);
    expect(
      instance.groupDictionary([
        {
          etymologyNumber: 0,
          examples: [],
          gloss: "Kind.",
          partOfSpeech: "adj",
          position: 0,
          senseId: "s1",
          source: "lexicon",
          wordId: "w1",
        },
      ]),
    ).toHaveLength(1);
    expect(
      instance.selectReadings(
        {
          attested: false,
          attestedSenses: [],
          language: "en",
          sequences: [],
          sequencesFound: 0,
          truncated: false,
          word: "unfair",
        },
        false,
        { limit: 5, offset: 0 },
      ),
    ).toStrictEqual({ found: 0, note: null, sequences: [] });
    expect(
      instance.toReadings(
        [{ affixUsage: 0, morphemes: [], stated: false }],
        instance.verdictsOf(
          {
            failed: [],
            model: "m",
            outcome: "synthesized",
            requests: 1,
            synthesized: [],
            version: "1",
            word: "unfair",
          },
          1,
        ),
        0,
      )[0],
    ).toMatchObject({ sequence: 1, synthesis: null });
  });
});
