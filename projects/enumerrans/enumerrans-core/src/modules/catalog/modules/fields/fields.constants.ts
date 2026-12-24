// 🔐 Private Constants

import type { FieldDefinition, FieldSlug } from "../../catalog.types";

/** One record per field; a missing field fails to compile. */

// 🔑 Public Constants

export const FIELD_DEFINITIONS: Record<FieldSlug, FieldDefinition> = {
  abundancy: {
    column: "abundancy",
    isFractional: true,
    name: "Relative abundance",
    note: "sigma(n) / n as a double for sorting and ranges; the Relative Abundance Club is the set sharing one value.",
    oeis: ["A017665", "A017666", "A259917"],
    slug: "abundancy",
  },
  "abundancy-denominator": {
    column: "abundancy_denominator",
    name: "Abundancy denominator",
    note: "The denominator of sigma(n) / n in lowest terms.",
    oeis: ["A017666"],
    slug: "abundancy-denominator",
  },
  "abundancy-numerator": {
    column: "abundancy_numerator",
    name: "Abundancy numerator",
    note: "The numerator of sigma(n) / n in lowest terms.",
    oeis: ["A017665"],
    slug: "abundancy-numerator",
  },
  "aliquot-length": {
    column: "aliquot_length",
    name: "Aliquot length",
    note: "How many steps the aliquot sequence of n takes before it ends or loops; none when it is unresolved or passes 10^12.",
    oeis: ["A098007", "A115350"],
    slug: "aliquot-length",
  },
  "aliquot-sum": {
    column: "aliquot_sum",
    name: "Aliquot sum",
    note: "s(n), the sum of the proper divisors of n; s(1) = 0 and s(p) = 1 for each prime p.",
    oeis: ["A001065"],
    slug: "aliquot-sum",
  },
  "bi-unitary-divisor-sum": {
    column: "bi_unitary_divisor_sum",
    name: "Sum of bi-unitary divisors",
    note: "The sum of the bi-unitary divisors of n: each d whose only common unitary divisor with n/d is 1.",
    oeis: ["A188999", "A189000"],
    slug: "bi-unitary-divisor-sum",
  },
  "divisor-count": {
    column: "divisor_count",
    name: "Count of divisors",
    note: "d(n), how many divisors n has.",
    oeis: ["A000005"],
    slug: "divisor-count",
  },
  "divisor-sum": {
    column: "divisor_sum",
    name: "Sum of divisors",
    note: "sigma(n), the sum of all divisors of n: its aliquot sum plus n.",
    oeis: ["A000203"],
    slug: "divisor-sum",
  },
  "infinitary-divisor-sum": {
    column: "infinitary_divisor_sum",
    name: "Sum of infinitary divisors",
    note: "The sum of the infinitary divisors of n: for each prime power p^e in n, p^k is an infinitary divisor when the binary digits of k are a subset of those of e.",
    oeis: ["A049417", "A007357"],
    slug: "infinitary-divisor-sum",
  },
  "quasi-aliquot-length": {
    column: "quasi_aliquot_length",
    name: "Quasi aliquot length",
    note: "How many steps the quasi aliquot sequence of n takes before it ends or loops.",
    oeis: [],
    slug: "quasi-aliquot-length",
  },
  "quasi-aliquot-sum": {
    column: "quasi_aliquot_sum",
    name: "Quasi aliquot sum",
    note: "q(n) = s(n) - 1, the sum of the non-trivial divisors of n.",
    oeis: ["A048050"],
    slug: "quasi-aliquot-sum",
  },
  "unitary-aliquot-sum": {
    column: "unitary_aliquot_sum",
    name: "Unitary aliquot sum",
    note: "s*(n), the sum of the unitary proper divisors of n.",
    oeis: ["A034460", "A002952"],
    slug: "unitary-aliquot-sum",
  },
  "unitary-divisor-count": {
    column: "unitary_divisor_count",
    name: "Count of unitary divisors",
    note: "How many unitary divisors n has, where a unitary divisor d has gcd(d, n/d) = 1.",
    oeis: [],
    slug: "unitary-divisor-count",
  },
  "unitary-divisor-sum": {
    column: "unitary_divisor_sum",
    name: "Sum of unitary divisors",
    note: "sigma*(n), the sum of the unitary divisors of n, such as 3 and 4 for 12.",
    oeis: ["A034448"],
    slug: "unitary-divisor-sum",
  },
};

/** Every field, one per numbers column. */
export const FIELDS: readonly FieldDefinition[] =
  Object.values(FIELD_DEFINITIONS);
