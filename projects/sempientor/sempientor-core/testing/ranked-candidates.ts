import type {
  SyntaxCoinage,
  SyntaxRanked,
} from "../src/modules/compose-coinages/modules/syntax/syntax.types";

/** A reading no survey stored: the defaults a result without one has. */
export const UNREAD: SyntaxCoinage = {
  breaksSpelling: false,
  newSense: false,
  partOfSpeechMatches: null,
  score: 0.5,
  wordId: null,
};

/** A request every test answers. */
export const REQUEST = {
  description: "gentle *and* kind",
  includeDictionary: true,
  language: "en",
  limit: 5,
};

/** A ranked candidate, `unkind`, with the fields a test overrides. */
export function ranked(
  over: Partial<SyntaxRanked["candidate"]> = {},
  reading: Partial<SyntaxCoinage> = {},
): SyntaxRanked {
  return {
    candidate: {
      corpusOccurrences: null,
      fit: 0.6,
      flags: { attested: false, belowFloor: false, blockedByMeaning: false },
      form: "unkind",
      meaning: null,
      occupants: [],
      parts: [
        {
          appliedSenseId: "a1",
          definition: "not",
          form: "un",
          gloss: "Not.",
          kind: "prefix",
          matchedSenseId: "s1",
          memberCount: 7,
          morphemeId: "m1",
          position: 0,
          similarity: 0.5,
        },
        {
          appliedSenseId: null,
          definition: null,
          form: "kind",
          gloss: "Gentle <and> caring.",
          kind: "root",
          matchedSenseId: "s2",
          memberCount: null,
          morphemeId: "m2",
          position: 1,
          similarity: 0.7,
        },
      ],
      phonotactics: { score: 0.2, transcription: "/x/", unseen: 0 },
      productivity: 7,
      reasons: [],
      ...over,
    },
    components: { semantic: 0.65 },
    rank: 4,
    reading: { ...UNREAD, partOfSpeechMatches: true, ...reading },
    score: 0.61,
  };
}
