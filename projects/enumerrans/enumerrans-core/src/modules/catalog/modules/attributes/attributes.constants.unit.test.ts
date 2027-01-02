import { describe, expect, it } from "vitest";

import { BUCKETS } from "../buckets/buckets.constants";
import { FIELDS } from "../fields/fields.constants";
import { CARRIED_BRANCHES, TAGS } from "../tags/tags.constants";

import { ATTRIBUTES, ROOTS } from "./attributes.constants";

/** Each root's attributes in menu order, each with its values or field. */
const TREE = [
  [
    "number",
    [
      [
        "magnitude",
        [
          "magnitude-1-9",
          "magnitude-10-99",
          "magnitude-100-999",
          "magnitude-1000-9999",
          "magnitude-10000-99999",
          "magnitude-100000-999999",
          "magnitude-1000000-9999999",
        ],
      ],
      ["primality", ["unit", "prime", "composite"]],
      ["prime-type", ["mersenne-prime"]],
    ],
  ],
  [
    "divisors",
    [
      [
        "divisor-rich",
        [
          "highly-composite",
          "superabundant",
          "colossally-abundant",
          "robin-violator",
        ],
      ],
      ["divisor-count", "divisor-count"],
      ["divisor-sum", "divisor-sum"],
      ["unitary-divisor-count", "unitary-divisor-count"],
      ["unitary-divisor-sum", "unitary-divisor-sum"],
      ["bi-unitary-divisor-sum", "bi-unitary-divisor-sum"],
      ["infinitary-divisor-sum", "infinitary-divisor-sum"],
    ],
  ],
  [
    "perfection",
    [
      [
        "perfection-type",
        ["exact-ratio", "near-misses", "chosen-divisors", "divisor-averages"],
      ],
      ["ratio-type", ["multi-perfect", "hemi-perfect"]],
      [
        "exact-ratio-type",
        ["hemi-perfect", "perfect", "tri-perfect", "quad-perfect"],
      ],
      ["near-miss-type", ["almost-perfect", "near-perfect", "quasi-perfect"]],
      [
        "chosen-divisor-type",
        [
          "semi-perfect",
          "unitary-perfect",
          "bi-unitary-perfect",
          "infinitary-perfect",
        ],
      ],
      ["divisor-average-type", ["harmonic", "sublime"]],
    ],
  ],
  [
    "abundancies",
    [
      ["friendliness", ["friendly", "solitary", "friendliness-unknown"]],
      ["abundancy", "abundancy"],
      ["abundancy-numerator", "abundancy-numerator"],
      ["abundancy-denominator", "abundancy-denominator"],
    ],
  ],
  [
    "aliquot",
    [
      ["abundance", ["deficient", "perfect", "abundant"]],
      ["abundant-type", ["primitive-abundant", "weird"]],
      [
        "aliquot-fate",
        ["terminates", "in-a-loop", "joins-a-loop", "unresolved"],
      ],
      [
        "loop-type",
        ["perfect", "amicable", "sociable", "aspiring", "socially-aspiring"],
      ],
      ["touchability", ["touchable", "untouchable"]],
      ["aliquot-sum", "aliquot-sum"],
      ["aliquot-length", "aliquot-length"],
      ["unitary-aliquot-sum", "unitary-aliquot-sum"],
    ],
  ],
  [
    "quasi-aliquot",
    [
      [
        "quasi-abundance",
        ["quasi-deficient", "quasi-perfect", "quasi-abundant"],
      ],
      [
        "quasi-aliquot-fate",
        [
          "quasi-terminates",
          "in-a-quasi-loop",
          "joins-a-quasi-loop",
          "quasi-unresolved",
        ],
      ],
      [
        "quasi-loop-type",
        [
          "quasi-perfect",
          "betrothed",
          "quasi-sociable",
          "quasi-aspiring",
          "quasi-socially-aspiring",
        ],
      ],
      ["quasi-touchability", ["quasi-touchable", "quasi-untouchable"]],
      ["quasi-aliquot-sum", "quasi-aliquot-sum"],
      ["quasi-aliquot-length", "quasi-aliquot-length"],
    ],
  ],
];

const VALUES = ATTRIBUTES.flatMap((attribute) =>
  "values" in attribute ? attribute.values : [],
);

describe("attributes", () => {
  it("lists each root's attributes, values and fields as the spec draws them", () => {
    const drawn = ROOTS.map((root) => [
      root.slug,
      ATTRIBUTES.filter((attribute) => attribute.root === root.slug).map(
        (attribute) => [
          attribute.slug,
          "values" in attribute ? attribute.values : attribute.field,
        ],
      ),
    ]);

    expect(drawn).toStrictEqual(TREE);
  });

  it("shares no slug between roots, attributes, bucket sets and values", () => {
    const slugs = [
      ...ROOTS.map((root) => root.slug),
      ...ATTRIBUTES.map((attribute) => attribute.slug),
      ...BUCKETS.map((bucket) => bucket.slug),
      ...new Set(VALUES),
    ];
    const repeated = slugs.filter((slug, index) => slugs.indexOf(slug) < index);

    expect(repeated).toStrictEqual([]);
  });

  it("lists every tag a number can carry under some attribute", () => {
    const parents = new Set(TAGS.flatMap((tag) => tag.parents));
    const carried = TAGS.map((tag) => tag.slug).filter(
      (slug) => !parents.has(slug) || CARRIED_BRANCHES.includes(slug),
    );

    expect(carried.filter((slug) => !VALUES.includes(slug))).toStrictEqual([]);
  });

  it("holds every field once, each with its own bucket sets", () => {
    const held = ATTRIBUTES.flatMap((attribute) =>
      "field" in attribute ? [attribute] : [],
    );
    const steps = held.flatMap(({ field, groupingSteps }) =>
      groupingSteps.map((slug) => `${field}: ${slug}`),
    );

    expect(held.map(({ field }) => field).toSorted()).toStrictEqual(
      FIELDS.map((field) => field.slug).toSorted(),
    );
    expect(steps.toSorted()).toStrictEqual(
      BUCKETS.map(({ field, slug }) => `${field}: ${slug}`).toSorted(),
    );
  });

  it("names and notes every root and attribute", () => {
    const blank = [...ROOTS, ...ATTRIBUTES].filter(
      ({ name, note }) => name.trim() === "" || note.trim() === "",
    );

    expect(blank).toStrictEqual([]);
  });

  it("marks the clean splits as exclusive", () => {
    const exclusive = ATTRIBUTES.flatMap((attribute) =>
      "isExclusive" in attribute ? [attribute.slug] : [],
    );

    expect(exclusive).toStrictEqual([
      "magnitude",
      "primality",
      "friendliness",
      "abundance",
      "aliquot-fate",
      "touchability",
      "quasi-abundance",
      "quasi-aliquot-fate",
      "quasi-touchability",
    ]);
  });

  it.each(ROOTS)(
    "names no two rows of $slug alike, grouping steps among them",
    ({ slug: root }) => {
      const names = ATTRIBUTES.flatMap((attribute) => {
        if (attribute.root !== root) return [];
        const field = "field" in attribute ? attribute.field : undefined;
        const steps = BUCKETS.filter((bucket) => bucket.field === field);

        return [attribute.name, ...steps.map(({ name }) => name)];
      });

      expect(new Set(names).size).toBe(names.length);
    },
  );
});
