import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  NO_KNOWN_MEMBERS,
  NO_MEMBERS_IN_RANGE,
} from "../../../testing/empty-tags";
import { ClassifyService } from "../classify/classify.service";
import { DivisorsService } from "../divisors/divisors.service";
import { FriendlinessService } from "../friendliness/friendliness.service";
import { SequencesService } from "../sequences/sequences.service";
import { SievesService } from "../sieves/sieves.service";

import {
  ATTRIBUTES,
  IMPLIED_VALUES,
} from "./modules/attributes/attributes.constants";
import {
  CARRIED_BRANCHES,
  FRIENDLINESS_TAG,
  TAGS,
} from "./modules/tags/tags.constants";

const PROVIDERS = [DivisorsService, SievesService];

// The catalog sweep took 96 s on a passing CI run, against seconds on a laptop.
const TIMEOUT = 300_000;

const MAX = 10_000;

/** The A067698 Robin violators from 3 up to 5040. */
const ROBIN_VIOLATORS = [
  3, 4, 5, 6, 8, 9, 10, 12, 16, 18, 20, 24, 30, 36, 48, 60, 72, 84, 120, 180,
  240, 360, 720, 840, 2520, 5040,
];

const PARENTS = new Map<string, readonly string[]>(
  TAGS.map((tag) => [tag.slug, tag.parents]),
);

/** The tags and every tag above them. */
function withParents(tags: ReadonlySet<string>): Set<string> {
  const all = new Set<string>(tags);
  for (const slug of all) {
    for (const parent of PARENTS.get(slug) ?? []) all.add(parent);
  }

  return all;
}

describe("catalog", () => {
  let classifyService: ClassifyService;
  let sequencesService: SequencesService;
  let friendlinessService: FriendlinessService;

  beforeAll(async () => {
    ({ instance: classifyService } = await buildTestingModule(ClassifyService, {
      providers: PROVIDERS,
    }));
    ({ instance: sequencesService } = await buildTestingModule(
      SequencesService,
      { providers: PROVIDERS },
    ));
    ({ instance: friendlinessService } = await buildTestingModule(
      FriendlinessService,
      { providers: PROVIDERS },
    ));
  });

  /** The tags of each number 1 to MAX, by classify, both sequence kinds and friendliness. */
  function tagsByNumber(): Set<string>[] {
    const context = classifyService.createRangeContext(MAX);
    const fates = sequencesService.sequenceFates(MAX);

    return Array.from({ length: MAX }, (_, index) => {
      const value = BigInt(index + 1);

      return new Set<string>([
        ...classifyService.classify(value, context),
        FRIENDLINESS_TAG[friendlinessService.friendliness(value, context)],
        sequencesService.sequenceFateOf(fates, "aliquot", index + 1).tag,
        sequencesService.sequenceFateOf(fates, "quasi-aliquot", index + 1).tag,
      ]);
    });
  }

  describe("producers", () => {
    let tagged: Set<string>[];
    const produced = new Map<string, number[]>();

    beforeAll(() => {
      tagged = tagsByNumber();
      for (const [index, tags] of tagged.entries()) {
        for (const tag of tags) {
          const list = produced.get(tag) ?? [];
          list.push(index + 1);
          produced.set(tag, list);
        }
      }
    }, TIMEOUT);

    const parents = new Set(TAGS.flatMap((tag) => tag.parents));
    const leaves = TAGS.filter((tag) => !parents.has(tag.slug)).map(
      (tag) => tag.slug,
    );
    const exempt = [...NO_KNOWN_MEMBERS, ...NO_MEMBERS_IN_RANGE];

    it("produces every leaf tag up to 10000 unless it is exempt for having no member in range", () => {
      const missing = leaves.filter(
        (slug) => !produced.has(slug) && !exempt.includes(slug),
      );

      expect(missing).toStrictEqual([]);
    });

    it("produces no tag from either no-member list, known or in range", () => {
      const found = exempt.filter((slug) => produced.has(slug));

      expect(found).toStrictEqual([]);
    });

    it("tags exactly the 26 Robin violators of A067698 from 3 up to 5040", () => {
      expect(produced.get("robin-violator")).toStrictEqual(ROBIN_VIOLATORS);
    });

    it("produces no branch but the ones a number carries itself", () => {
      const carried = [...parents].filter((slug) => produced.has(slug));

      expect(carried.toSorted()).toStrictEqual(
        [...CARRIED_BRANCHES].toSorted(),
      );
    });

    it("gives every tagged number each parent that is itself a tag", () => {
      const orphans = tagged.flatMap((tags, index) =>
        [...tags].flatMap((tag) =>
          (PARENTS.get(tag) ?? [])
            .filter((parent) => produced.has(parent) && !tags.has(parent))
            .map((parent) => `${index + 1}: ${tag} without ${parent}`),
        ),
      );

      expect(orphans).toStrictEqual([]);
    });

    /** Whether a number counts under a value, itself or below. */
    const counts = (tags: ReadonlySet<string>, value: string): boolean =>
      CARRIED_BRANCHES.includes(value)
        ? tags.has(value)
        : withParents(tags).has(value);
    const impliedPairs = Object.entries(IMPLIED_VALUES).flatMap(
      ([narrow, implied]) => implied.map((wide) => [narrow, wide] as const),
    );

    it.each(impliedPairs)("counts every %s number under %s", (narrow, wide) => {
      const missed = tagged.flatMap((tags, index) =>
        tags.has(narrow) && !counts(tags, wide) ? [index + 1] : [],
      );

      expect(missed).toStrictEqual([]);
    });

    it("names every implying value with no number up to 10000 to prove it", () => {
      const unproven = impliedPairs
        .map(([narrow]) => narrow)
        .filter((narrow) => !produced.has(narrow));

      expect([...new Set(unproven)].toSorted()).toStrictEqual([
        "quad-perfect",
        "quasi-aspiring",
        "quasi-perfect",
        "quasi-sociable",
        "sociable",
      ]);
    });

    it("counts each value's numbers up to 10000 as recorded", () => {
      const values = new Set<string>(
        ATTRIBUTES.flatMap((attribute) =>
          "values" in attribute ? attribute.values : [],
        ),
      );
      const found = Object.fromEntries(
        [...values].map((value) => [
          value,
          tagged.filter((tags) => counts(tags, value)).length,
        ]),
      );

      expect(found).toStrictEqual({
        abundant: 2488,
        "almost-perfect": 14,
        amicable: 10,
        aspiring: 89,
        betrothed: 14,
        "bi-unitary-perfect": 3,
        "chosen-divisors": 2485,
        "colossally-abundant": 8,
        composite: 8770,
        deficient: 7508,
        "divisor-averages": 13,
        "exact-ratio": 10,
        "friendliness-unknown": 6018,
        friendly: 358,
        harmonic: 12,
        "hemi-perfect": 4,
        "highly-composite": 20,
        "in-a-loop": 14,
        "in-a-quasi-loop": 14,
        "infinitary-perfect": 3,
        "joins-a-loop": 213,
        "joins-a-quasi-loop": 259,
        "magnitude-1-9": 9,
        "magnitude-10-99": 90,
        "magnitude-100-999": 900,
        "magnitude-1000-9999": 9000,
        "magnitude-10000-99999": 1,
        "magnitude-100000-999999": 0,
        "magnitude-1000000-9999999": 0,
        "mersenne-prime": 5,
        "multi-perfect": 6,
        "near-misses": 35,
        "near-perfect": 21,
        perfect: 4,
        prime: 1229,
        "primitive-abundant": 98,
        "quad-perfect": 0,
        "quasi-abundant": 2488,
        "quasi-aspiring": 0,
        "quasi-deficient": 7512,
        "quasi-perfect": 0,
        "quasi-sociable": 0,
        "quasi-socially-aspiring": 259,
        "quasi-terminates": 9727,
        "quasi-touchable": 8788,
        "quasi-unresolved": 0,
        "quasi-untouchable": 1212,
        "robin-violator": 26,
        "semi-perfect": 2485,
        sociable: 0,
        "socially-aspiring": 124,
        solitary: 3624,
        sublime: 1,
        superabundant: 19,
        terminates: 9055,
        touchable: 8788,
        "tri-perfect": 2,
        unit: 1,
        "unitary-perfect": 3,
        unresolved: 718,
        untouchable: 1212,
        weird: 7,
      });
    });

    it.each(
      ATTRIBUTES.flatMap((attribute) =>
        "isExclusive" in attribute ? [attribute] : [],
      ),
    )(
      "puts every number under exactly one value of $slug",
      ({ values }: { values: readonly string[] }) => {
        const split = tagged.flatMap((tags, index) => {
          const held = values.filter((value) => counts(tags, value));

          return held.length === 1 ? [] : [`${index + 1}: ${held.join(" ")}`];
        });

        expect(split).toStrictEqual([]);
      },
    );
  });
});
