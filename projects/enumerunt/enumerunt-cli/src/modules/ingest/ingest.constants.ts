import type { FIELDS } from "@codebase/enumerunt-core";
import type { NumberEntity } from "@codebase/enumerunt-db";

// 🔐 Private Constants

// 🔑 Public Constants

/** The `--max` when none is given. */
export const DEFAULT_MAX = 10_000;

/** The largest value a roaringbitmap holds: it stores 32-bit integers. */
export const BITMAP_LIMIT = 2_147_483_647;

/**
 * The largest `--max`. The untouchable sieve is quadratic or worse, so
 * `createRangeContext` took 2.1 s at 10,000, 21.5 s at 30,000 and 103 s at
 * 50,000 (100,000 ran much longer), the most that fits the Job in about two
 * minutes. Far below `BITMAP_LIMIT`.
 */
export const MAX_NUMBER = 50_000;

/** Rows per insert statement, which bounds its parameters. */
export const BATCH_SIZE = 1000;

/** The `numbers` property each field reads. */
export const FIELD_PROPERTY: Record<
  (typeof FIELDS)[number]["slug"],
  keyof NumberEntity
> = {
  abundancy: "abundancy",
  "abundancy-denominator": "abundancyDenominator",
  "abundancy-numerator": "abundancyNumerator",
  "aliquot-length": "aliquotLength",
  "aliquot-sum": "aliquotSum",
  "bi-unitary-divisor-sum": "biUnitaryDivisorSum",
  "divisor-count": "divisorCount",
  "divisor-sum": "divisorSum",
  "infinitary-divisor-sum": "infinitaryDivisorSum",
  "quasi-aliquot-length": "quasiAliquotLength",
  "quasi-aliquot-sum": "quasiAliquotSum",
  "unitary-aliquot-sum": "unitaryAliquotSum",
  "unitary-divisor-count": "unitaryDivisorCount",
  "unitary-divisor-sum": "unitaryDivisorSum",
};
