import { BUCKETS } from "../buckets/buckets.constants";
import { FIELD_DEFINITIONS } from "../fields/fields.constants";

import type { TagSlug } from "../../../classify/classify.types";
import type {
  AttributeDefinition,
  AttributeSlug,
  CatalogTagSlug,
  FieldSlug,
  RootDefinition,
  RootSlug,
} from "../../catalog.types";

// 🔐 Private Constants

/** A field as a number attribute, grouped by its bucket sets. */
const fieldAttribute = (
  field: FieldSlug,
  root: RootSlug,
  order: number,
): AttributeDefinition => ({
  field,
  groupingSteps: BUCKETS.filter((bucket) => bucket.field === field).map(
    (bucket) => bucket.slug,
  ),
  name: FIELD_DEFINITIONS[field].name,
  note: FIELD_DEFINITIONS[field].note,
  order,
  root,
  slug: field,
});

/** One record per root; a missing root fails to compile. */
const ROOT_DEFINITIONS: Record<RootSlug, RootDefinition> = {
  abundancies: {
    name: "Abundancy",
    note: "The ratio sigma(n) / n, and who shares it.",
    order: 4,
    slug: "abundancies",
  },
  aliquot: {
    name: "Aliquot",
    note: "The sum of the proper divisors, and where repeating it leads.",
    order: 5,
    slug: "aliquot",
  },
  divisors: {
    name: "Divisors",
    note: "How many divisors a number has, and what they sum to.",
    order: 2,
    slug: "divisors",
  },
  number: {
    name: "Number",
    note: "What a number is on its own: its magnitude and primality.",
    order: 1,
    slug: "number",
  },
  perfection: {
    name: "Perfection",
    note: "The ways a number is perfect, or close to it.",
    order: 3,
    slug: "perfection",
  },
  "quasi-aliquot": {
    name: "Quasi-aliquot",
    note: "The proper divisor sum less 1, and where repeating it leads.",
    order: 6,
    slug: "quasi-aliquot",
  },
};

/** One record per attribute; a missing attribute or field fails to compile. */
const ATTRIBUTE_DEFINITIONS: Record<AttributeSlug, AttributeDefinition> = {
  abundance: {
    isExclusive: true,
    name: "Abundance class",
    note: "Whether the aliquot sum is below, equal to or above the number.",
    order: 21,
    root: "aliquot",
    slug: "abundance",
    values: ["deficient", "perfect", "abundant"],
  },
  abundancy: fieldAttribute("abundancy", "abundancies", 18),
  "abundancy-denominator": fieldAttribute(
    "abundancy-denominator",
    "abundancies",
    20,
  ),
  "abundancy-numerator": fieldAttribute(
    "abundancy-numerator",
    "abundancies",
    19,
  ),
  "abundant-type": {
    name: "Abundant type",
    note: "The special kinds of abundant number.",
    order: 22,
    root: "aliquot",
    slug: "abundant-type",
    values: ["primitive-abundant", "weird"],
  },
  "aliquot-fate": {
    isExclusive: true,
    name: "Fate",
    note: "Where the aliquot sequence ends.",
    order: 23,
    root: "aliquot",
    slug: "aliquot-fate",
    values: ["terminates", "in-a-loop", "joins-a-loop", "unresolved"],
  },
  "aliquot-length": fieldAttribute("aliquot-length", "aliquot", 27),
  "aliquot-sum": {
    ...fieldAttribute("aliquot-sum", "aliquot", 26),
    isSelectingDefault: true,
  },
  "bi-unitary-divisor-sum": fieldAttribute(
    "bi-unitary-divisor-sum",
    "divisors",
    9,
  ),
  "chosen-divisor-type": {
    name: "Perfect over some divisors",
    note: "Numbers perfect over a chosen set of their divisors.",
    order: 15,
    root: "perfection",
    slug: "chosen-divisor-type",
    values: [
      "semi-perfect",
      "unitary-perfect",
      "bi-unitary-perfect",
      "infinitary-perfect",
    ],
  },
  "divisor-average-type": {
    name: "Divisor patterns",
    note: "Identities on the count, sum and harmonic mean of the divisors.",
    order: 16,
    root: "perfection",
    slug: "divisor-average-type",
    values: ["harmonic", "sublime"],
  },
  "divisor-count": {
    ...fieldAttribute("divisor-count", "divisors", 5),
    isSelectingDefault: true,
  },
  "divisor-rich": {
    name: "Divisor-rich",
    note: "Numbers with unusually many or large divisors for their size.",
    order: 4,
    root: "divisors",
    slug: "divisor-rich",
    values: [
      "highly-composite",
      "superabundant",
      "colossally-abundant",
      "robin-violator",
    ],
  },
  "divisor-sum": {
    ...fieldAttribute("divisor-sum", "divisors", 6),
    isSelectingDefault: true,
  },
  "exact-ratio-type": {
    name: "Whole or half ratio",
    note: "Which whole number, or whole number and a half, sigma(n) / n is.",
    order: 13,
    root: "perfection",
    slug: "exact-ratio-type",
    values: ["hemi-perfect", "perfect", "tri-perfect", "quad-perfect"],
  },
  friendliness: {
    isExclusive: true,
    name: "Friendliness",
    note: "Whether another number shares a number's abundancy.",
    order: 17,
    root: "abundancies",
    slug: "friendliness",
    values: ["friendly", "solitary", "friendliness-unknown"],
  },
  "infinitary-divisor-sum": fieldAttribute(
    "infinitary-divisor-sum",
    "divisors",
    10,
  ),
  "loop-type": {
    name: "Loop type",
    note: "The kind of loop a number is in or joins.",
    order: 24,
    root: "aliquot",
    slug: "loop-type",
    values: [
      "perfect",
      "amicable",
      "sociable",
      "aspiring",
      "socially-aspiring",
    ],
  },
  magnitude: {
    isExclusive: true,
    name: "Magnitude",
    note: "The order of magnitude of a number, set by how many digits it has.",
    order: 1,
    root: "number",
    slug: "magnitude",
    values: [
      "magnitude-1-9",
      "magnitude-10-99",
      "magnitude-100-999",
      "magnitude-1000-9999",
      "magnitude-10000-99999",
      "magnitude-100000-999999",
      "magnitude-1000000-9999999",
    ],
  },
  "near-miss-type": {
    name: "Near misses",
    note: "Numbers that miss perfection by a little.",
    order: 14,
    root: "perfection",
    slug: "near-miss-type",
    values: ["almost-perfect", "near-perfect", "quasi-perfect"],
  },
  "perfection-type": {
    name: "Perfection type",
    note: "The family of perfection a number belongs to.",
    order: 11,
    root: "perfection",
    slug: "perfection-type",
    values: [
      "exact-ratio",
      "near-misses",
      "chosen-divisors",
      "divisor-averages",
    ],
  },
  primality: {
    isExclusive: true,
    name: "Primality",
    note: "Whether a number is the unit, prime or composite.",
    order: 2,
    root: "number",
    slug: "primality",
    values: ["unit", "prime", "composite"],
  },
  "prime-type": {
    name: "Prime type",
    note: "The special kinds of prime.",
    order: 3,
    root: "number",
    slug: "prime-type",
    values: ["mersenne-prime"],
  },
  "quasi-abundance": {
    isExclusive: true,
    name: "Quasi-abundance class",
    note: "Whether the quasi-aliquot sum is below, equal to or above the number.",
    order: 29,
    root: "quasi-aliquot",
    slug: "quasi-abundance",
    values: ["quasi-deficient", "quasi-perfect", "quasi-abundant"],
  },
  "quasi-aliquot-fate": {
    isExclusive: true,
    name: "Quasi-fate",
    note: "Where the quasi-aliquot sequence ends.",
    order: 30,
    root: "quasi-aliquot",
    slug: "quasi-aliquot-fate",
    values: [
      "quasi-terminates",
      "in-a-quasi-loop",
      "joins-a-quasi-loop",
      "quasi-unresolved",
    ],
  },
  "quasi-aliquot-length": fieldAttribute(
    "quasi-aliquot-length",
    "quasi-aliquot",
    34,
  ),
  "quasi-aliquot-sum": fieldAttribute("quasi-aliquot-sum", "quasi-aliquot", 33),
  "quasi-loop-type": {
    name: "Quasi-loop type",
    note: "The kind of quasi-loop a number is in or joins.",
    order: 31,
    root: "quasi-aliquot",
    slug: "quasi-loop-type",
    values: [
      "quasi-perfect",
      "betrothed",
      "quasi-sociable",
      "quasi-aspiring",
      "quasi-socially-aspiring",
    ],
  },
  "quasi-touchability": {
    isExclusive: true,
    name: "Quasi-touchability",
    note: "Whether a number is the quasi-aliquot sum of any number.",
    order: 32,
    root: "quasi-aliquot",
    slug: "quasi-touchability",
    values: ["quasi-touchable", "quasi-untouchable"],
  },
  "ratio-type": {
    name: "Ratio type",
    note: "Whether sigma(n) / n is a whole number, or a whole number and a half.",
    order: 12,
    root: "perfection",
    slug: "ratio-type",
    values: ["multi-perfect", "hemi-perfect"],
  },
  touchability: {
    isExclusive: true,
    name: "Touchability",
    note: "Whether a number is the aliquot sum of any number.",
    order: 25,
    root: "aliquot",
    slug: "touchability",
    values: ["touchable", "untouchable"],
  },
  "unitary-aliquot-sum": fieldAttribute("unitary-aliquot-sum", "aliquot", 28),
  "unitary-divisor-count": fieldAttribute(
    "unitary-divisor-count",
    "divisors",
    7,
  ),
  "unitary-divisor-sum": fieldAttribute("unitary-divisor-sum", "divisors", 8),
};

// 🔑 Public Constants

/** Every attribute, root by root, in menu order. */
export const ATTRIBUTES: readonly AttributeDefinition[] = Object.values(
  ATTRIBUTE_DEFINITIONS,
).toSorted((a, b) => a.order - b.order);

/** The wider values every number carrying a value counts under. */
export const IMPLIED_VALUES: Partial<
  Record<TagSlug, readonly CatalogTagSlug[]>
> = {
  amicable: ["in-a-loop"],
  aspiring: ["joins-a-loop"],
  betrothed: ["in-a-quasi-loop"],
  "colossally-abundant": ["superabundant"],
  "mersenne-prime": ["prime"],
  perfect: ["multi-perfect", "in-a-loop"],
  "primitive-abundant": ["abundant"],
  "quad-perfect": ["multi-perfect"],
  "quasi-aspiring": ["joins-a-quasi-loop"],
  "quasi-perfect": ["in-a-quasi-loop"],
  "quasi-sociable": ["in-a-quasi-loop"],
  "quasi-socially-aspiring": ["joins-a-quasi-loop"],
  sociable: ["in-a-loop"],
  "socially-aspiring": ["joins-a-loop"],
  "tri-perfect": ["multi-perfect"],
  weird: ["abundant"],
};

/** Every root, in menu order. */
export const ROOTS: readonly RootDefinition[] = Object.values(
  ROOT_DEFINITIONS,
).toSorted((a, b) => a.order - b.order);
