import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TranscriptionsService } from "../../../../../../../survey-phonotactic/modules/learn-phonotactics/modules/transcriptions/transcriptions.service";
import { ComposeReadingsService } from "../../../../../compose-readings/compose-readings.service";

import { ScreenCandidatesService } from "./screen-candidates.service";

import type {
  MatchedAffix,
  MatchedRoot,
} from "../../../../../../../similar-senses/modules/match-morphemes/match-morphemes.types";
import type {
  AffixSenseProfile,
  Derivation,
} from "../../../../../../compose-coinages.types";
import type {
  CandidatePart,
  Neighbor,
  RawCandidate,
} from "../../compose-candidates-from-matches.types";

const PROVIDERS = [TranscriptionsService];

const readings = new ComposeReadingsService();

/** A matched affix of the given spelling and kind. */
function affix(form: string, kind: string, similarity = 0.4): MatchedAffix {
  return {
    form,
    gloss: `gloss of ${form}`,
    kind,
    memberCount: 9,
    morphemeId: id(form),
    senseId: id(`sense-${form}`),
    similarity,
  };
}

/** An id that is no one's: the functions under test never read ids as uuids. */
function id(name: string): string {
  return `id-${name}`;
}

/** A part of the given kind, only what a function under test reads. */
function part(
  matchedSenseId: string,
  overrides: Partial<CandidatePart> = {},
): CandidatePart {
  return {
    appliedSenseId: null,
    definition: null,
    form: "kind",
    gloss: "gloss",
    kind: "root",
    matchedSenseId,
    memberCount: null,
    morphemeId: "m",
    position: 0,
    similarity: 1,
    ...overrides,
  };
}

/** The profile of an affix sense. */
function profile(
  form: string,
  kind: string,
  selects: string[],
  produces: string[],
  weight = 1,
): AffixSenseProfile {
  return {
    affixId: id(form),
    form,
    kind,
    position: 0,
    produces,
    selects,
    senseId: id(`applied-${form}`),
    weight,
  };
}

/** A matched root of the given spelling and part of speech. */
function root(
  form: string,
  partOfSpeech: string,
  similarity = 0.5,
): MatchedRoot {
  return {
    form,
    gloss: `gloss of ${form}`,
    lemma: form,
    morphemeId: id(form),
    partOfSpeech,
    senseId: id(`sense-${form}`),
    similarity,
    wordId: id(`word-${form}`),
  };
}

describe(ScreenCandidatesService, () => {
  let service: ScreenCandidatesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ScreenCandidatesService, {
      providers: PROVIDERS,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ScreenCandidatesService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(ScreenCandidatesService);
  });

  /** Composes derivations through the readings service for unit assertions. */
  function composeDerivations(request: {
    maximumDepth: number;
    profiles: readonly AffixSenseProfile[];
    roots: readonly MatchedRoot[];
  }): Derivation[] {
    return service.composeDerivations({ ...request, readings });
  }

  describe(composeDerivations, () => {
    it("attaches a prefix before and a suffix after the roots whose part of speech it selects", () => {
      const forms = composeDerivations({
        maximumDepth: 1,
        profiles: [
          profile("un", "prefix", ["adj"], ["adj"]),
          profile("er", "suffix", ["verb"], ["noun"]),
        ],
        roots: [root("kind", "adj"), root("wrap", "verb")],
      }).map(({ form }) => form);

      expect(forms).toStrictEqual(["unkind", "wraper"]);
    });

    it("drops a silent e and turns y to i as adjoin does", () => {
      const forms = composeDerivations({
        maximumDepth: 1,
        profiles: [
          profile("er", "suffix", ["adj", "verb"], ["noun"]),
          profile("ness", "suffix", ["adj"], ["noun"]),
        ],
        roots: [root("singe", "verb"), root("happy", "adj")],
      }).map(({ form }) => form);

      expect(forms).toStrictEqual(["singer", "happier", "happiness"]);
    });

    it("skips a root that is not lowercase letters, as the survey does", () => {
      const forms = composeDerivations({
        maximumDepth: 1,
        profiles: [profile("un", "prefix", ["adj"], ["adj"])],
        roots: [
          root("Kind", "adj"),
          root("well-off", "adj"),
          root("fair", "adj"),
        ],
      }).map(({ form }) => form);

      expect(forms).toStrictEqual(["unfair"]);
    });

    it("keeps the first derivation of a form, the heavier sense", () => {
      const derivations = composeDerivations({
        maximumDepth: 1,
        profiles: [
          { ...profile("un", "prefix", ["adj"], ["adj"], 5), senseId: "heavy" },
          {
            ...profile("un", "prefix", ["adj"], ["verb"], 1),
            senseId: "light",
          },
        ],
        roots: [root("kind", "adj")],
      });

      expect(derivations).toHaveLength(1);
      expect(derivations[0]?.parts[0]?.senseId).toBe("heavy");
    });

    it("stacks a second affix on a form whose part of speech it selects, never the same affix twice", () => {
      const forms = composeDerivations({
        maximumDepth: 2,
        profiles: [
          profile("un", "prefix", ["adj"], ["adj"]),
          profile("er", "suffix", ["adj"], ["noun"]),
        ],
        roots: [root("kind", "adj"), root("fair", "adj")],
      }).map(({ form }) => form);

      expect(forms).toStrictEqual([
        "unkind",
        "unfair",
        "kinder",
        "fairer",
        "unfairer",
        "unkinder",
      ]);
    });

    it("stops at one affix at depth one and reaches nothing without a selected root", () => {
      const profiles = [profile("er", "suffix", ["verb"], ["noun"])];

      expect(
        composeDerivations({
          maximumDepth: 1,
          profiles,
          roots: [root("kind", "adj")],
        }),
      ).toStrictEqual([]);
    });
  });

  describe("rankCandidates", () => {
    const roots = [root("kind", "adj", 0.9), root("fair", "adj", 0.3)];
    const affixes = [affix("un", "prefix", 0.5)];
    const profiles = [profile("un", "prefix", ["adj"], ["adj"], 4)];

    it("scores a candidate by the mean similarity of its parts and orders them best first, ties by spelling", () => {
      const candidates = service.rankCandidates({
        affixes,
        definitions: new Map([[id("applied-un"), "not"]]),
        derivations: composeDerivations({ maximumDepth: 1, profiles, roots }),
        profiles,
        roots,
      });

      expect(candidates.map(({ form }) => form)).toStrictEqual([
        "unkind",
        "unfair",
      ]);
      expect(candidates[0]?.fit).toBeCloseTo(0.7);
      expect(candidates[1]?.fit).toBeCloseTo(0.4);
      expect(candidates[0]?.productivity).toBe(4);
      expect(
        candidates[0]?.parts.map(({ form, kind }) => [form, kind]),
      ).toStrictEqual([
        ["un", "prefix"],
        ["kind", "root"],
      ]);
      expect(candidates[0]?.parts[0]).toMatchObject({
        appliedSenseId: id("applied-un"),
        definition: "not",
        memberCount: 9,
        position: 0,
      });
    });

    it("leaves a definition null when none was induced and drops a part of no match", () => {
      const [candidate] = service.rankCandidates({
        affixes,
        definitions: new Map(),
        derivations: [
          {
            form: "unkind",
            parts: [
              {
                affixId: id("un"),
                position: 0,
                rootId: null,
                senseId: id("applied-un"),
              },
              {
                affixId: null,
                position: 1,
                rootId: id("kind"),
                senseId: null,
              },
              {
                affixId: null,
                position: 2,
                rootId: id("stray"),
                senseId: null,
              },
            ],
            produces: [],
          },
        ],
        profiles,
        roots,
      });

      expect(candidate?.parts).toHaveLength(2);
      expect(candidate?.parts[0]?.definition).toBeNull();
    });

    it("breaks equal fit by fewer parts first", () => {
      const both = [
        profile("un", "prefix", ["adj"], ["adj"]),
        profile("er", "suffix", ["adj"], ["noun"]),
      ];
      const matched = [affix("un", "prefix", 0.5), affix("er", "suffix", 0.5)];
      const candidates = service.rankCandidates({
        affixes: matched,
        definitions: new Map(),
        derivations: composeDerivations({
          maximumDepth: 2,
          profiles: both,
          roots: [root("kind", "adj", 0.5)],
        }),
        profiles: both,
        roots: [root("kind", "adj", 0.5)],
      });

      expect(candidates.map(({ form }) => form)).toStrictEqual([
        "kinder",
        "unkind",
        "unkinder",
      ]);
    });
  });

  describe("compareProfiles", () => {
    it("orders by weight, then place, then morpheme", () => {
      const sorted = [
        { ...profile("b", "prefix", [], [], 1), position: 1 },
        profile("c", "prefix", [], [], 1),
        profile("a", "prefix", [], [], 1),
        profile("z", "prefix", [], [], 9),
      ].toSorted((a, b) => service.compareProfiles(a, b));

      expect(sorted.map(({ form }) => form)).toStrictEqual([
        "z",
        "a",
        "c",
        "b",
      ]);
    });
  });

  describe("meanFit", () => {
    it("is the mean of the similarities", () => {
      expect(
        service.meanFit([
          part("a", { similarity: 0.2 }),
          part("b", { similarity: 0.6 }),
        ]),
      ).toBeCloseTo(0.4);
    });
  });

  describe("partRows", () => {
    it("describes a root by its gloss and an affix by its induced definition", () => {
      const candidate: RawCandidate = {
        fit: 1,
        form: "unkind",
        parts: [
          part("a", { definition: "not", form: "un", kind: "prefix" }),
          part("b", { form: "kind", gloss: "gentle" }),
        ],
        productivity: 1,
      };

      expect(service.partRows(candidate)).toStrictEqual([
        {
          definition: "not",
          form: "un",
          glosses: [],
          kind: "prefix",
        },
        {
          definition: null,
          form: "kind",
          glosses: ["gentle"],
          kind: "root",
        },
      ]);
    });
  });

  describe("selectNeighbors", () => {
    const senses = [
      { gloss: "g1", lemma: "kind", partOfSpeech: "adj", senseId: "s1" },
      { gloss: "g2", lemma: "un-", partOfSpeech: "prefix", senseId: "s2" },
      { gloss: "g3", lemma: "cruel", partOfSpeech: "adj", senseId: "s3" },
      { gloss: "g4", lemma: "mean", partOfSpeech: "adj", senseId: "s4" },
    ];
    const similar = [
      { senseId: "s1", similarity: 0.99 },
      { senseId: "s2", similarity: 0.9 },
      { senseId: "s3", similarity: 0.8 },
      { senseId: "s4", similarity: 0.7 },
    ];

    it("drops the candidate's own roots and affix entries and keeps the nearest few with their similarity", () => {
      expect(
        service.selectNeighbors({
          count: 1,
          rootForms: ["kind"],
          senses,
          similar,
        }),
      ).toStrictEqual([{ ...senses[2], similarity: 0.8 }]);
    });

    it("gives a sense the search did not return no similarity", () => {
      expect(
        service.selectNeighbors({
          count: 5,
          rootForms: [],
          senses: senses.slice(2, 3),
          similar: [],
        })[0]?.similarity,
      ).toBe(0);
    });
  });

  describe("transcribe", () => {
    it("joins the first clean transcription of each part at the morpheme boundary", () => {
      const said = service.transcribe(
        [part("prefix"), part("root")],
        new Map([
          ["prefix", ["/ʌn/"]],
          ["root", ["/n(j)u/", "/ˈkaɪnd/"]],
        ]),
      );

      expect(said?.transcription).toBe("/ʌn.ˈkaɪnd/");
      expect(said?.syllables).toHaveLength(2);
    });

    it("gives nothing when a part has no pronunciation or none of clean structure", () => {
      expect(service.transcribe([part("root")], new Map())).toBeUndefined();
      expect(
        service.transcribe([part("root")], new Map([["root", ["/n(j)u/"]]])),
      ).toBeUndefined();
    });
  });

  describe("chunk", () => {
    it("splits into slices of at most the size, in order, and nothing into none", () => {
      expect.hasAssertions();
      expect(service.chunk([1, 2, 3, 4, 5], 2)).toStrictEqual([
        [1, 2],
        [3, 4],
        [5],
      ]);
      expect(service.chunk([], 3)).toStrictEqual([]);
    });
  });

  describe("withoutRootsAndAffixes", () => {
    const make = (
      lemma: string,
      senseId: string,
      partOfSpeech = "adj",
    ): Neighbor => ({ gloss: "g", lemma, partOfSpeech, senseId });

    it("drops senses of the roots' words, whatever their case, and keeps the first count", () => {
      expect.hasAssertions();
      expect(
        service.withoutRootsAndAffixes(
          [make("Fair", "1"), make("unjust", "2"), make("partial", "3")],
          ["fair"],
          1,
        ),
      ).toStrictEqual([make("unjust", "2")]);
    });

    it("drops affix entries of every kind, so a candidate's own affix cannot block it", () => {
      expect.hasAssertions();
      expect(
        service.withoutRootsAndAffixes(
          [
            make("un-", "1", "prefix"),
            make("-er", "2", "suffix"),
            make("-x-", "3", "infix"),
            make("-y-", "4", "interfix"),
            make("z-…", "5", "circumfix"),
            make("unjust", "6"),
          ],
          [],
          5,
        ),
      ).toStrictEqual([make("unjust", "6")]);
    });
  });
});
