import { describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";
import { LetterUtilitiesService } from "../../letter-utilities.service";
import { LETTER_ORIENTATION_NAMES } from "../../letter.constants";

import { HebrewKatakanaLetterAttributesService } from "./hebrew-katakana-letter-attributes.service";

describe(HebrewKatakanaLetterAttributesService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      HebrewKatakanaLetterAttributesService,
      {
        mocks: [LetterUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(HebrewKatakanaLetterAttributesService);
  });

  it("keys Hebrew letter evaluators by prefix, orientation, and script", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      HebrewKatakanaLetterAttributesService,
      {
        imports: [CodeModule, MatrixModule],
        providers: [
          AttributeContextService,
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
      HebrewKatakanaLetterAttributesService,
      {
        imports: [CodeModule, MatrixModule],
        providers: [
          AttributeContextService,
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
