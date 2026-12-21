import { describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicContextService } from "../../../../../characteristic-context/characteristic-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";
import { LetterUtilitiesService } from "../../letter-utilities.service";
import { LETTER_ORIENTATION_NAMES } from "../../letter.constants";

import { HebrewKatakanaLetterCharacteristicsService } from "./hebrew-katakana-letter-characteristics.service";

describe(HebrewKatakanaLetterCharacteristicsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      HebrewKatakanaLetterCharacteristicsService,
      {
        mocks: [LetterUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(HebrewKatakanaLetterCharacteristicsService);
  });

  it("keys Hebrew letter evaluators by prefix, orientation, and script", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      HebrewKatakanaLetterCharacteristicsService,
      {
        imports: [CodeModule, MatrixModule],
        providers: [
          CharacteristicContextService,
          LetterUtilitiesService,
          SubmatrixUtilitiesService,
        ],
      },
    );
    const evaluators = instance.hebrewEvaluators({
      glyph: "A",
      prefix: "lamed",
      shape: "a closed end",
      template: ["65", "ed", "88"],
    });

    expect(evaluators.map((evaluator) => evaluator.metadata.key)).toStrictEqual(
      LETTER_ORIENTATION_NAMES.map((name) => `lamed${name}HebrewCount`),
    );
  });

  it("keys Katakana letter evaluators by prefix, orientation, and script", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      HebrewKatakanaLetterCharacteristicsService,
      {
        imports: [CodeModule, MatrixModule],
        providers: [
          CharacteristicContextService,
          LetterUtilitiesService,
          SubmatrixUtilitiesService,
        ],
      },
    );
    const evaluators = instance.katakanaEvaluators({
      glyph: "A",
      prefix: "yu",
      shape: "a closed end",
      template: ["65", "ed", "88"],
    });

    expect(evaluators.map((evaluator) => evaluator.metadata.key)).toStrictEqual(
      LETTER_ORIENTATION_NAMES.map((name) => `yu${name}KatakanaCount`),
    );
  });
});
