import _ from "lodash";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { PronunciationPhonemesService } from "../pronunciation-phonemes/pronunciation-phonemes.service";

import { PronunciationEcclesiasticalService } from "./pronunciation-ecclesiastical.service";

import type { PronunciationPhoneme } from "../../pronunciation.types";

describe(PronunciationEcclesiasticalService, () => {
  let service: PronunciationEcclesiasticalService;
  const vowels = new Set(["a", "e", "i", "o", "u"]);
  const getStringPhoneme = vi.fn<(_map: unknown, key: string) => string>(
    (_map: unknown, key: string) => key,
  );

  beforeAll(async () => {
    const built = await buildTestingModule(PronunciationEcclesiasticalService, {
      providers: [
        {
          provide: PronunciationPhonemesService,
          useValue: { getStringPhoneme },
        },
      ],
    });

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PronunciationEcclesiasticalService,
      {
        providers: [
          {
            provide: PronunciationPhonemesService,
            useValue: { getStringPhoneme },
          },
        ],
      },
    );

    expect(instance).toBeInstanceOf(PronunciationEcclesiasticalService);
  });

  it.each<[string, number, PronunciationPhoneme[], number]>([
    ["cena", 0, ["ch"], 0],
    ["caelum", 0, ["ch"], 0],
    ["cca", 0, ["ch"], 1],
    ["ca", 0, ["k"], 0],
    ["ac", 1, ["k"], 1],
    ["ge", 0, ["dg"], 0],
    ["gaelic", 0, ["dg"], 0],
    ["gga", 0, ["dg"], 1],
    ["ga", 0, ["g"], 0],
    ["ag", 1, ["g"], 1],
    ["mihi", 2, ["k"], 2],
    ["nihil", 2, ["k"], 2],
    ["aho", 1, [], 1],
    ["ia", 0, ["j"], 0],
    ["maia", 2, ["j"], 2],
    ["aia", 1, ["i"], 1],
    ["mix", 1, ["i"], 1],
    ["xai", 2, ["i"], 2],
    ["i", 0, ["i"], 0],
    ["asa", 1, ["z"], 1],
    ["scen", 0, ["sh"], 1],
    ["sca", 0, ["s"], 0],
    ["ssa", 0, ["s"], 1],
    ["as", 1, ["s"], 1],
    ["tio", 0, ["ts"], 0],
    ["ta", 0, ["t"], 0],
    ["axa", 1, ["gz"], 1],
    ["xce", 0, ["ksh"], 1],
    ["xta", 0, ["ks"], 0],
    ["a", 0, ["a"], 0],
    ["aem", 0, ["ae"], 1],
    ["nca", 0, ["nc"], 1],
  ])(
    "should classify the letter of %s at %i as %j and stop at %i",
    (wordString, index, expected, expectedIndex) => {
      const phonemes: PronunciationPhoneme[] = [];

      const nextIndex = service.processEcclesiasticalCharacter({
        ch: wordString.charAt(index),
        index,
        isVowel: (letter) => vowels.has(letter),
        phonemes,
        word: _.toArray(wordString),
        wordString,
      });

      expect(phonemes).toStrictEqual(expected);
      expect(nextIndex).toBe(expectedIndex);
    },
  );
});
