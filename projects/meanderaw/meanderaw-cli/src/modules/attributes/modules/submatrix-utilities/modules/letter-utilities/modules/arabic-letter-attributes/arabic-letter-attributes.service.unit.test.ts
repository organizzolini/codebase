import { describe, expect, it } from "vitest";

import { CodeModule, MatrixModule } from "@codebase/meanderaw-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributeContextService } from "../../../../../attribute-context/attribute-context.service";
import { SubmatrixUtilitiesService } from "../../../../submatrix-utilities.service";
import { LetterUtilitiesService } from "../../letter-utilities.service";
import { LETTER_ORIENTATION_NAMES } from "../../letter.constants";

import { ArabicLetterAttributesService } from "./arabic-letter-attributes.service";

describe(ArabicLetterAttributesService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      ArabicLetterAttributesService,
      {
        mocks: [LetterUtilitiesService],
      },
    );

    expect(instance).toBeInstanceOf(ArabicLetterAttributesService);
  });

  it("keys Arabic letter evaluators by prefix, orientation, and script", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      ArabicLetterAttributesService,
      {
        imports: [CodeModule, MatrixModule],
        providers: [
          AttributeContextService,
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
