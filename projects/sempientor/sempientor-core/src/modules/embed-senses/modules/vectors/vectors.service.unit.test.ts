import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EmbeddingWidthError } from "../../embed-senses.constants";

import { VectorsService } from "./vectors.service";

describe(VectorsService, () => {
  let service: VectorsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(VectorsService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(VectorsService);

    expect(instance).toBeInstanceOf(VectorsService);
  });

  describe("senseDocument", () => {
    it("writes the headword, then the part of speech in parentheses, then the gloss", () => {
      expect.hasAssertions();
      expect(
        service.senseDocument({
          gloss: "To trace the outline of.",
          lemma: "describe",
          partOfSpeech: "verb",
        }),
      ).toBe("describe (verb): To trace the outline of.");
    });
  });

  describe("vectorLiteral", () => {
    it("writes the numbers in brackets, comma separated", () => {
      expect.hasAssertions();
      expect(service.vectorLiteral([0.5, -1, 0])).toBe("[0.5,-1,0]");
    });
  });

  describe("assertVectorWidth", () => {
    it("accepts vectors of the width and refuses one of another", () => {
      expect.hasAssertions();
      expect(() => {
        service.assertVectorWidth(
          [
            [1, 2],
            [3, 4],
          ],
          2,
        );
      }).not.toThrow();
      expect(() => {
        service.assertVectorWidth([[1, 2], [3]], 2);
      }).toThrow(EmbeddingWidthError);
    });
  });
});
