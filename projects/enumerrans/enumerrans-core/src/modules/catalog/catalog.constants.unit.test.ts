import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { MEASURES, METRICS } from "./catalog-measures.constants";
import { BUCKETS } from "./modules/buckets/buckets.constants";
import { FIELD_DEFINITIONS, FIELDS } from "./modules/groups/fields.constants";
import { GROUPS } from "./modules/groups/groups.constants";
import { OEIS_SEQUENCES } from "./modules/tags/oeis.constants";
import {
  CARRIED_BRANCHES,
  childrenOf,
  isBelow,
  NO_KNOWN_MEMBERS,
  NO_MEMBERS_IN_RANGE,
  TAG_ANCESTORS,
  TAG_DEFINITIONS,
  TAGS,
} from "./modules/tags/tags.constants";

import type {
  CatalogTagSlug,
  GroupDefinition,
  TagDefinition,
} from "./catalog.types";

/** Each branch of the spec's tag tree, with its children as drawn. */
const TREE: Record<string, string[]> = {
  abundance: ["deficient", "perfect", "abundant"],
  abundant: ["primitive-abundant", "weird"],
  aliquot: ["abundance", "aliquot-fate", "touchability"],
  "aliquot-fate": ["terminates", "in-a-loop", "joins-a-loop", "unresolved"],
  "chosen-divisors": [
    "semi-perfect",
    "unitary-perfect",
    "bi-unitary-perfect",
    "infinitary-perfect",
  ],
  "divisor-averages": ["harmonic", "sublime"],
  "divisor-rich": ["highly-composite", "superabundant", "robin-violator"],
  "exact-ratio": ["multi-perfect", "hemi-perfect"],
  friendliness: ["friendly", "solitary", "friendliness-unknown"],
  "in-a-loop": ["perfect", "amicable", "sociable"],
  "in-a-quasi-loop": ["quasi-perfect", "betrothed", "quasi-sociable"],
  "joins-a-loop": ["aspiring", "socially-aspiring"],
  "joins-a-quasi-loop": ["quasi-aspiring", "quasi-socially-aspiring"],
  magnitude: [
    "magnitude-1-10",
    "magnitude-11-100",
    "magnitude-101-1000",
    "magnitude-1001-10000",
    "magnitude-10001-100000",
    "magnitude-100001-1000000",
  ],
  "multi-perfect": ["perfect", "tri-perfect", "quad-perfect"],
  "near-misses": ["almost-perfect", "near-perfect", "quasi-perfect"],
  perfection: [
    "exact-ratio",
    "near-misses",
    "chosen-divisors",
    "divisor-averages",
  ],
  primality: ["unit", "prime", "composite"],
  prime: ["mersenne-prime"],
  "quasi-abundance": ["quasi-deficient", "quasi-perfect", "quasi-abundant"],
  "quasi-aliquot": [
    "quasi-abundance",
    "quasi-aliquot-fate",
    "quasi-touchability",
  ],
  "quasi-aliquot-fate": [
    "quasi-terminates",
    "in-a-quasi-loop",
    "joins-a-quasi-loop",
    "quasi-unresolved",
  ],
  "quasi-touchability": ["quasi-touchable", "quasi-untouchable"],
  superabundant: ["colossally-abundant"],
  touchability: ["touchable", "untouchable"],
};

/** Every OEIS ID a tag or field cites. */
function citedIds(): string[] {
  return [
    ...TAGS.flatMap((tag) => tag.oeis),
    ...FIELDS.flatMap((field) => field.oeis),
  ];
}

/** The range groups whose chains link finer to coarser, with the problems found in each link. */
function rangeChainProblems(
  groups: readonly Pick<
    GroupDefinition,
    "coarser" | "field" | "kind" | "slug" | "width"
  >[],
): string[] {
  const chains = groups.filter(
    (group) => group.kind === "field-range" || group.kind === "number-range",
  );
  return chains.flatMap((finer) => {
    if (finer.coarser === undefined) return [];
    const coarser = chains.find((group) => group.slug === finer.coarser);
    if (coarser === undefined) return [`${finer.slug}: no coarser group`];
    const problems: string[] = [];
    if (coarser.kind !== finer.kind || coarser.field !== finer.field) {
      problems.push(`${finer.slug}: different field or kind`);
    }
    const ratio = (coarser.width ?? Number.NaN) / (finer.width ?? Number.NaN);
    if (!(Math.abs(ratio - Math.round(ratio)) < 1e-9)) {
      problems.push(`${finer.slug}: width is not a multiple`);
    }
    return problems;
  });
}

/** The OEIS IDs the discussion cites, read from the checked-in fixture. */
function readDiscussionIds(): string[] {
  return readFileSync(
    new URL(
      "../../../testing/fixtures/catalog/discussion-oeis-ids.txt",
      import.meta.url,
    ),
    "utf8",
  )
    .split("\n")
    .filter((line) => line !== "");
}

/** The slugs of the tags a predicate picks, sorted. */
function slugsWhere(predicate: (tag: TagDefinition) => boolean): string[] {
  return TAGS.filter((tag) => predicate(tag))
    .map((tag) => tag.slug)
    .toSorted();
}

/** The tag with the given slug. */
function tagOf(slug: CatalogTagSlug): TagDefinition {
  const tag = TAGS.find((entry) => entry.slug === slug);
  if (tag === undefined) throw new Error(`no tag ${slug}`);
  return tag;
}

describe("catalog", () => {
  describe("tag graph", () => {
    it("is acyclic, so every walk up the parents ends", () => {
      const visiting = new Set<CatalogTagSlug>();
      const done = new Set<CatalogTagSlug>();

      /** Depth-first walk up the parents; a tag reached again on the path is a cycle. */
      function visit(slug: CatalogTagSlug): void {
        if (done.has(slug)) return;
        if (visiting.has(slug)) throw new Error(`cycle through ${slug}`);
        visiting.add(slug);
        for (const parent of tagOf(slug).parents) visit(parent);
        visiting.delete(slug);
        done.add(slug);
      }

      for (const tag of TAGS) visit(tag.slug);

      expect(done.size).toBe(TAGS.length);
    });

    it.each([
      ["weird", ["abundant", "abundance", "aliquot"]],
      ["mersenne-prime", ["prime", "primality"]],
      ["amicable", ["in-a-loop", "aliquot-fate", "aliquot"]],
    ] as const)("puts %s below every tag above it", (slug, above) => {
      expect([...(TAG_ANCESTORS.get(slug) ?? [])].toSorted()).toStrictEqual(
        [...above].toSorted(),
      );
    });

    it("answers children in rank order, and what is anywhere below", () => {
      expect(childrenOf("abundant")).toStrictEqual([
        "primitive-abundant",
        "weird",
      ]);
      expect(childrenOf("weird")).toStrictEqual([]);
      expect(isBelow("weird", "abundance")).toBe(true);
      expect(isBelow("abundance", "weird")).toBe(false);
      expect(isBelow("abundance", "abundance")).toBe(false);
      expect(isBelow("no-such-tag", "abundance")).toBe(false);
    });

    it("carries only branches with children", () => {
      expect(
        CARRIED_BRANCHES.filter((slug) => childrenOf(slug).length === 0),
      ).toStrictEqual([]);
    });

    it("follows every parent of a tag with several", () => {
      expect([...(TAG_ANCESTORS.get("perfect") ?? [])]).toStrictEqual(
        expect.arrayContaining(["perfection", "abundance", "aliquot-fate"]),
      );
    });

    it("draws each branch's children in the spec's order", () => {
      const drawn = TAGS.map((tag) => [
        tag.slug,
        TAGS.filter((child) => child.parents.includes(tag.slug)).map(
          (child) => child.slug,
        ),
      ]).filter(([, children]) => children?.length !== 0);

      expect(Object.fromEntries(drawn)).toStrictEqual(TREE);
    });

    it("roots the graph at the spec's seven headings, in order", () => {
      const roots = TAGS.filter((tag) => tag.parents.length === 0);

      expect(roots.map((tag) => tag.slug)).toStrictEqual([
        "magnitude",
        "primality",
        "perfection",
        "divisor-rich",
        "friendliness",
        "aliquot",
        "quasi-aliquot",
      ]);
    });

    it("shows the spec's display names for the renamed tags", () => {
      const names = (
        [
          "aliquot-fate",
          "quasi-aliquot-fate",
          "friendliness-unknown",
          "magnitude-101-1000",
        ] as const
      ).map((slug) => tagOf(slug).name);

      expect(names).toStrictEqual([
        "Fate",
        "Quasi fate",
        "Friendliness unknown",
        "101–1,000",
      ]);
    });

    it("names among a group's nested tags only tags the group holds", () => {
      const stray = GROUPS.flatMap((group) =>
        (group.nestedTags ?? []).filter((tag) => !group.tags?.includes(tag)),
      );

      expect(stray).toStrictEqual([]);
    });
  });

  describe("buckets", () => {
    it("share no slug with each other or with a tag", () => {
      const slugs = [...TAGS, ...BUCKETS].map((entry) => entry.slug);

      expect(new Set(slugs).size).toBe(slugs.length);
    });

    it("slice every other field, never the abundancy fraction's parts", () => {
      expect(new Set(BUCKETS.map((bucket) => bucket.field))).toStrictEqual(
        new Set(
          FIELDS.map((field) => field.slug).filter(
            (slug) =>
              slug !== "abundancy-numerator" &&
              slug !== "abundancy-denominator",
          ),
        ),
      );
    });

    it("name each set after its field and size", () => {
      expect(BUCKETS.map((bucket) => bucket.slug)).toStrictEqual([
        "divisor-count-by-10",
        "unitary-divisor-count-by-10",
        "aliquot-length-by-10",
        "quasi-aliquot-length-by-10",
        "abundancy-by-0-1",
        "abundancy-by-0-5",
        "abundancy-by-1",
        "aliquot-sum-by-magnitude",
        "bi-unitary-divisor-sum-by-magnitude",
        "divisor-sum-by-magnitude",
        "infinitary-divisor-sum-by-magnitude",
        "quasi-aliquot-sum-by-magnitude",
        "unitary-aliquot-sum-by-magnitude",
        "unitary-divisor-sum-by-magnitude",
      ]);
    });
  });

  describe("menu flags", () => {
    it("filters by every tag but the headings and the branches not marked F", () => {
      expect(slugsWhere((tag) => !tag.isFilterable)).toStrictEqual(
        [
          "abundance",
          "aliquot",
          "aliquot-fate",
          "friendliness",
          "magnitude",
          "primality",
          "quasi-abundance",
          "quasi-aliquot",
          "quasi-aliquot-fate",
          "quasi-touchability",
          "touchability",
        ].toSorted(),
      );
    });

    it("groups and selects by every branch with at least two children but the headings", () => {
      const branches = Object.entries(TREE)
        .filter(([, children]) => children.length > 1)
        .map(([slug]) => slug)
        .filter((slug) => slug !== "aliquot" && slug !== "quasi-aliquot")
        .toSorted();

      expect(slugsWhere((tag) => tag.isGroupable)).toStrictEqual(branches);
      expect(slugsWhere((tag) => tag.isSelectable)).toStrictEqual(branches);
    });

    it("sorts only by the branches whose children have a natural order", () => {
      expect(slugsWhere((tag) => tag.isSortable)).toStrictEqual([
        "abundance",
        "magnitude",
        "quasi-abundance",
      ]);
    });

    it("disables only the tags with no member known anywhere", () => {
      expect(slugsWhere((tag) => tag.isDisabled)).toStrictEqual(
        [...NO_KNOWN_MEMBERS].toSorted(),
      );
    });
  });

  describe("slugs", () => {
    it("are unique within each table", () => {
      const tables = [
        TAGS.map((tag) => tag.slug),
        GROUPS.map((group) => group.slug),
        FIELDS.map((field) => field.slug),
        MEASURES.map((measure) => measure.slug),
        METRICS.map((metric) => metric.slug),
        OEIS_SEQUENCES.map((sequence) => sequence.id),
      ];

      const duplicated = tables.filter(
        (slugs) => new Set(slugs).size !== slugs.length,
      );

      expect(duplicated).toStrictEqual([]);
    });

    it("are kebab case, so a query can name them without escaping", () => {
      const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/;
      const slugs = [
        ...TAGS.map((tag) => tag.slug),
        ...GROUPS.map((group) => group.slug),
        ...FIELDS.map((field) => field.slug),
        ...MEASURES.map((measure) => measure.slug),
        ...METRICS.map((metric) => metric.slug),
      ];

      expect(slugs.filter((slug) => !kebab.test(slug))).toStrictEqual([]);
    });

    it("key each tag and field record by its slug", () => {
      const mismatched = [
        ...Object.entries(TAG_DEFINITIONS),
        ...Object.entries(FIELD_DEFINITIONS),
      ].filter(([key, record]) => key !== record.slug);

      expect(mismatched).toStrictEqual([]);
    });
  });

  describe("ranks", () => {
    it("are unique within the groups", () => {
      const ranks = GROUPS.map((group) => group.rank);

      expect(new Set(ranks).size).toBe(ranks.length);
    });

    it("are unique within the OEIS sequences", () => {
      const ranks = OEIS_SEQUENCES.map((sequence) => sequence.rank);

      expect(new Set(ranks).size).toBe(ranks.length);
    });
  });

  describe("names and notes", () => {
    it("are non-empty for every tag, group, field, measure, metric and OEIS sequence", () => {
      const entries = [
        ...TAGS,
        ...GROUPS,
        ...FIELDS,
        ...MEASURES,
        ...METRICS,
        ...OEIS_SEQUENCES,
      ];
      const blank = entries
        .filter((entry) => entry.name.trim() === "" || entry.note.trim() === "")
        .map((entry) => entry.name);

      expect(blank).toStrictEqual([]);
    });

    it("say none are known for every tag with no member known anywhere", () => {
      const unexplained = NO_KNOWN_MEMBERS.filter(
        (slug) => !/none are known/i.test(tagOf(slug).note),
      );

      expect(unexplained).toStrictEqual([]);
    });
  });

  describe("members", () => {
    it("keeps the no-member lists disjoint", () => {
      const shared = NO_KNOWN_MEMBERS.filter((slug) =>
        NO_MEMBERS_IN_RANGE.includes(slug),
      );

      expect(shared).toStrictEqual([]);
    });

    it("gives Quasi perfect no members, with a note saying none are known", () => {
      expect(NO_KNOWN_MEMBERS).toContain("quasi-perfect");
      expect(tagOf("quasi-perfect").note).toMatch(/none are known/i);
    });
  });

  describe("oEIS coverage", () => {
    it.each(readDiscussionIds())("cites %s on a tag or field", (id) => {
      expect(citedIds()).toContain(id);
    });

    it("lists every cited ID in OEIS_SEQUENCES", () => {
      const listed = new Set(OEIS_SEQUENCES.map((sequence) => sequence.id));

      expect(citedIds().filter((id) => !listed.has(id))).toStrictEqual([]);
    });
  });

  describe("range chains", () => {
    it("link each finer group to a coarser one on the same field, by a whole-number width", () => {
      expect(rangeChainProblems(GROUPS)).toStrictEqual([]);
    });

    it("reports each broken link: a missing coarser group, a different field, and a width that is not a multiple", () => {
      const broken: Parameters<typeof rangeChainProblems>[0] = [
        {
          coarser: "abundance",
          field: "abundancy",
          kind: "field-range",
          slug: "abundancy-by-0-1",
          width: 0.1,
        },
        {
          coarser: "abundancy-by-1",
          field: "abundancy",
          kind: "field-range",
          slug: "abundancy-by-0-5",
          width: 0.3,
        },
        {
          field: "abundancy-numerator",
          kind: "field-range",
          slug: "abundancy-by-1",
          width: 1,
        },
      ];

      expect(rangeChainProblems(broken)).toStrictEqual([
        "abundancy-by-0-1: no coarser group",
        "abundancy-by-0-5: different field or kind",
        "abundancy-by-0-5: width is not a multiple",
      ]);
    });
  });
});
