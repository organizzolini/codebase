import { describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CharacteristicContextService } from "../../../../../characteristic-context/characteristic-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";
import { LetterUtilitiesService } from "../../letter-utilities.service";
import { LETTER_ORIENTATION_NAMES } from "../../letter.constants";

import { ArabicLetterCharacteristicsService } from "./arabic-letter-characteristics.service";

describe(ArabicLetterCharacteristicsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      ArabicLetterCharacteristicsService,
      {
        mocks: [LetterUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(ArabicLetterCharacteristicsService);
  });

  it("keys Arabic letter evaluators by prefix, orientation, and script", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      ArabicLetterCharacteristicsService,
      {
        imports: [CodeModule, MatrixModule],
        providers: [
          CharacteristicContextService,
          LetterUtilitiesService,
          SubmatrixUtilitiesService,
        ],
      },
    );
    const evaluators = instance.formEvaluators([
      {
        glyph: "A",
        prefix: "seenFinal",
        shape: "a closed end",
        template: ["65", "ed", "88"],
      },
    ]);

    expect(evaluators.map((evaluator) => evaluator.metadata.key)).toStrictEqual(
      LETTER_ORIENTATION_NAMES.map((name) => `seenFinal${name}ArabicCount`),
    );
  });
});
