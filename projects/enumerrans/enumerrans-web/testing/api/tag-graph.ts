import type { AttributesQuery } from "../../src/graphql/generated/operations";

/** A fixture row, as both queries read it. */
export type FixtureAttribute =
  AttributesQuery["attributes"]["attributes"][number] & {
    isNumeric: boolean;
  };

/** Root slug and name. */
const ROOTS: readonly (readonly [string, string])[] = [
  ["number", "Number"],
  ["perfection", "Perfection"],
  ["aliquot", "Aliquot"],
  ["quasi-aliquot", "Quasi aliquot"],
];

/** Slug, name, root, "O" when sortable, and values. */
const ATTRIBUTES: readonly (readonly [
  string,
  string,
  string,
  string,
  string,
])[] = [
  ["primality", "Primality", "number", "", "prime composite"],
  ["prime-type", "Prime type", "number", "", "mersenne-prime"],
  [
    "perfection-type",
    "Perfection type",
    "perfection",
    "",
    "exact-ratio near-misses",
  ],
  [
    "exact-ratio-type",
    "Exact ratio kind",
    "perfection",
    "",
    "perfect unitary-perfect",
  ],
  ["abundance", "Abundance", "aliquot", "O", "deficient perfect abundant"],
  ["abundant-type", "Abundant type", "aliquot", "", "primitive-abundant weird"],
  ["loop-type", "Loop type", "aliquot", "", "perfect sociable"],
  [
    "quasi-abundance",
    "Quasi abundance",
    "quasi-aliquot",
    "O",
    "quasi-perfect quasi-abundant",
  ],
];

/** Each value's slug and name, in the API's tag rank order. */
const VALUES: readonly (readonly [string, string])[] = [
  ["prime", "Prime"],
  ["mersenne-prime", "Mersenne prime"],
  ["composite", "Composite"],
  ["exact-ratio", "Exact ratio"],
  ["near-misses", "Near misses"],
  ["deficient", "Deficient"],
  ["perfect", "Perfect"],
  ["unitary-perfect", "Unitary perfect"],
  ["abundant", "Abundant"],
  ["primitive-abundant", "Primitive abundant"],
  ["weird", "Weird"],
  ["sociable", "Sociable"],
  ["quasi-perfect", "Quasi perfect"],
  ["quasi-abundant", "Quasi abundant"],
];

/** A row offering nothing yet. */
export function toRow(
  slug: string,
  name: string,
  facts: Partial<FixtureAttribute> = {},
): FixtureAttribute {
  return {
    count: null,
    groupingSteps: null,
    isDisabled: false,
    isFilterable: false,
    isFilteringRequired: false,
    isGroupable: false,
    isMultivalued: null,
    isNumeric: false,
    isSelectable: false,
    isSelectingDefault: false,
    isSortable: false,
    name,
    note: "",
    oeis: [],
    operators: [],
    parents: [],
    slug,
    valueType: null,
    ...facts,
  };
}

/** The fixture's roots, attributes and values, in the order the API answers. */
export const TAG_ATTRIBUTES: readonly FixtureAttribute[] = [
  ...ROOTS.map(([slug, name]) => toRow(slug, name)),
  ...ATTRIBUTES.map(([slug, name, root, flags], order) =>
    toRow(slug, name, {
      isFilterable: true,
      isGroupable: true,
      isMultivalued: true,
      isSortable: flags.includes("O"),
      operators: ["IS", "ALL_OF", "ANY"],
      parents: [{ order, slug: root }],
      valueType: "CATEGORY",
    }),
  ),
  ...VALUES.map(([slug, name]) => {
    const isDisabled = slug === "quasi-perfect";

    return toRow(slug, name, {
      count: isDisabled ? 0 : 1234,
      isDisabled,
      isFilterable: true,
      isSelectable: true,
      note: isDisabled ? "No number is known to be one." : "",
      oeis: slug === "weird" ? ["A006037"] : [],
      parents: ATTRIBUTES.flatMap((row) => {
        const attribute = row[0];
        const values = row[4];
        const order = values.split(" ").indexOf(slug);

        return order === -1 ? [] : [{ order: order + 1, slug: attribute }];
      }),
    });
  }),
];
