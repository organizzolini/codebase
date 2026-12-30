import _ from "lodash";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PronunciationClassicalService } from "./pronunciation-classical.service";

describe(PronunciationClassicalService, () => {
  let service: PronunciationClassicalService;

  beforeAll(async () => {
    const built = await buildTestingModule(PronunciationClassicalService);

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PronunciationClassicalService,
    );

    expect(instance).toBeInstanceOf(PronunciationClassicalService);
  });

  it.each<[string, number, string[], number]>([
    ["hora", 0, ["H"], 0],
    ["ahead", 1, ["H"], 1],
    ["rhetor", 1, [], 1],
    ["ia", 0, ["J"], 0],
    ["aia", 1, ["J"], 1],
    ["pix", 1, ["I"], 1],
    ["nja", 1, ["I"], 1],
    ["tja", 1, ["I"], 1],
    ["bja", 1, ["J"], 1],
    ["j", 0, ["J"], 0],
    ["nc", 0, ["NG"], 0],
    ["na", 0, ["N"], 0],
    ["n", 0, ["N"], 0],
    ["bs", 0, ["p"], 0],
    ["ba", 0, ["B"], 0],
    ["b", 0, ["B"], 0],
    ["a", 0, ["A"], 0],
    ["aet", 0, ["AE"], 1],
    ["ae", 0, ["AE"], 1],
    ["qui", 0, ["KW"], 0],
    ["z", 0, ["Z"], 0],
    ["a?b", 1, [""], 1],
  ])(
    "should classify the letter of %s at %i as %j and stop at %i",
    (word, index, expected, expectedIndex) => {
      const phonemes: string[] = [];

      const nextIndex = service.processClassicalCharacter({
        ch: word.charAt(index),
        index,
        isVowel: (at) => /^[aeiou]$/.test(word.charAt(at)),
        phonemes,
        word: _.toArray(word),
      });

      expect(phonemes).toStrictEqual(expected);
      expect(nextIndex).toBe(expectedIndex);
    },
  );
});
