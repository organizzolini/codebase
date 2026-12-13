import type {
  MeasureDefinition,
  MeasureSlug,
  MetricDefinition,
} from "./catalog.types";

// 🔐 Private Constants

/** One record per measure; a missing measure fails to compile. */
const MEASURE_DEFINITIONS: Record<MeasureSlug, MeasureDefinition> = {
  count: {
    aggregate: null,
    expression: null,
    icon: "hash",
    name: "Count",
    note: "How many numbers the set holds.",
    predicate: null,
    rank: 10,
    slug: "count",
    unit: "count",
  },
  "max-divisor-count": {
    aggregate: "max",
    expression: "divisor_count",
    icon: "arrow-up",
    name: "Highest count of divisors",
    note: "The largest d(n) in the set.",
    predicate: null,
    rank: 20,
    slug: "max-divisor-count",
    unit: "count",
  },
  "sum-aliquot-sum": {
    aggregate: "sum",
    expression: "aliquot_sum",
    icon: "sigma",
    name: "Sum of aliquot sums",
    note: "The total of s(n) over the set.",
    predicate: null,
    rank: 40,
    slug: "sum-aliquot-sum",
    unit: "none",
  },
  "sum-divisor-sum": {
    aggregate: "sum",
    expression: "divisor_sum",
    icon: "sigma",
    name: "Sum of sigma",
    note: "The total of sigma(n) over the set.",
    predicate: null,
    rank: 30,
    slug: "sum-divisor-sum",
    unit: "none",
  },
};

// 🔑 Public Constants

/** Every measure, one per seeded catalog row. */
export const MEASURES: readonly MeasureDefinition[] =
  Object.values(MEASURE_DEFINITIONS);

/** Every metric: a formula over measures. */
export const METRICS: readonly MetricDefinition[] = [
  {
    expression: {
      kind: "operator",
      operands: [
        { kind: "measure", measure: "sum-divisor-sum" },
        { kind: "measure", measure: "count" },
      ],
      operator: "divide",
    },
    icon: "calculator",
    name: "Mean sum of divisors",
    note: "The total of sigma(n) divided by the count of numbers.",
    rank: 10,
    slug: "mean-divisor-sum",
    unit: "none",
  },
  {
    expression: {
      kind: "operator",
      operands: [
        { kind: "measure", measure: "sum-aliquot-sum" },
        { kind: "measure", measure: "count" },
      ],
      operator: "divide",
    },
    icon: "calculator",
    name: "Mean aliquot sum",
    note: "The total of s(n) divided by the count of numbers.",
    rank: 20,
    slug: "mean-aliquot-sum",
    unit: "none",
  },
];
