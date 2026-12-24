import type { BucketDefinition } from "../../catalog.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The start of the one power-of-ten bucket below 1. */
export const BELOW_ONE = "below-1";

/** Each power-of-ten bucket's start, in order; 0 stands for `BELOW_ONE`. */
export const POWER_OF_TEN_STARTS: readonly number[] = [
  0,
  1,
  ...Array.from({ length: 14 }, (_, index) => 10 ** (index + 1) + 1),
];

/**
 * Every way of bucketing a continuous field.
 */
export const BUCKETS: readonly BucketDefinition[] = [
  {
    field: "divisor-count",
    kind: "step",
    name: "Count of divisors by 10",
    note: "Count of divisors in steps of 10.",
    rank: 1,
    slug: "divisor-count-by-10",
    width: 10,
  },
  {
    field: "unitary-divisor-count",
    kind: "step",
    name: "Count of unitary divisors by 10",
    note: "Count of unitary divisors in steps of 10.",
    rank: 2,
    slug: "unitary-divisor-count-by-10",
    width: 10,
  },
  {
    field: "aliquot-length",
    kind: "step",
    name: "Aliquot length by 10",
    note: "Aliquot length in steps of 10.",
    rank: 3,
    slug: "aliquot-length-by-10",
    width: 10,
  },
  {
    field: "quasi-aliquot-length",
    kind: "step",
    name: "Quasi aliquot length by 10",
    note: "Quasi aliquot length in steps of 10.",
    rank: 4,
    slug: "quasi-aliquot-length-by-10",
    width: 10,
  },
  {
    field: "abundancy",
    kind: "step",
    name: "Abundancy by 0.1",
    note: "Relative abundance in steps of 0.1.",
    rank: 5,
    slug: "abundancy-by-0-1",
    width: 0.1,
  },
  {
    field: "abundancy",
    kind: "step",
    name: "Abundancy by 0.5",
    note: "Relative abundance in steps of 0.5.",
    rank: 6,
    slug: "abundancy-by-0-5",
    width: 0.5,
  },
  {
    field: "abundancy",
    kind: "step",
    name: "Abundancy by 1",
    note: "Relative abundance in steps of 1.",
    rank: 7,
    slug: "abundancy-by-1",
    width: 1,
  },
  {
    field: "aliquot-sum",
    kind: "power-of-ten",
    name: "Aliquot sum by magnitude",
    note: "Aliquot sum by the power of ten it reaches.",
    rank: 8,
    slug: "aliquot-sum-by-magnitude",
  },
  {
    field: "bi-unitary-divisor-sum",
    kind: "power-of-ten",
    name: "Sum of bi-unitary divisors by magnitude",
    note: "Sum of bi-unitary divisors by the power of ten it reaches.",
    rank: 9,
    slug: "bi-unitary-divisor-sum-by-magnitude",
  },
  {
    field: "divisor-sum",
    kind: "power-of-ten",
    name: "Sum of divisors by magnitude",
    note: "Sum of divisors by the power of ten it reaches.",
    rank: 10,
    slug: "divisor-sum-by-magnitude",
  },
  {
    field: "infinitary-divisor-sum",
    kind: "power-of-ten",
    name: "Sum of infinitary divisors by magnitude",
    note: "Sum of infinitary divisors by the power of ten it reaches.",
    rank: 11,
    slug: "infinitary-divisor-sum-by-magnitude",
  },
  {
    field: "quasi-aliquot-sum",
    kind: "power-of-ten",
    name: "Quasi aliquot sum by magnitude",
    note: "Quasi aliquot sum by the power of ten it reaches.",
    rank: 12,
    slug: "quasi-aliquot-sum-by-magnitude",
  },
  {
    field: "unitary-aliquot-sum",
    kind: "power-of-ten",
    name: "Unitary aliquot sum by magnitude",
    note: "Unitary aliquot sum by the power of ten it reaches.",
    rank: 13,
    slug: "unitary-aliquot-sum-by-magnitude",
  },
  {
    field: "unitary-divisor-sum",
    kind: "power-of-ten",
    name: "Sum of unitary divisors by magnitude",
    note: "Sum of unitary divisors by the power of ten it reaches.",
    rank: 14,
    slug: "unitary-divisor-sum-by-magnitude",
  },
];
