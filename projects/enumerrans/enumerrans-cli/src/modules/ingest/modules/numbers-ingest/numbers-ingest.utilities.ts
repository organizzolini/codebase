import {
  abundancy,
  aliquotSum,
  classify,
  createRangeContext,
  divisorCount,
  divisorSum,
  factorize,
  friendliness,
  FRIENDLINESS_TAG,
  sequenceFateOf,
  sequenceFates,
} from "@codebase/enumerrans-core";
import { NumberEntity } from "@codebase/enumerrans-db";

import type {
  EdgeRow,
  IngestedNumber,
  NumberRows,
  NumberTagRow,
} from "./numbers-ingest.types";
import type { RangeContext, SequenceFates } from "@codebase/enumerrans-core";

// 🌎 Public Functions

/** The next term of each sequence kind, unless it is 0 or less. */
export function aliquotEdgesOf(n: bigint): EdgeRow[] {
  const aliquot = aliquotSum(n);
  const targets: [string, bigint][] = [
    ["aliquot", aliquot],
    ["quasi-aliquot", aliquot - 1n],
  ];

  return targets
    .filter(([, target]) => target > 0n)
    .map(([kind, target]) => ({
      kind,
      source: n.toString(),
      target: target.toString(),
    }));
}

/** One edge from n / p to n for each distinct prime p dividing n. */
export function divisorEdgesOf(n: bigint): EdgeRow[] {
  return [...factorize(n).keys()].map((prime) => ({
    source: (n / prime).toString(),
    target: n.toString(),
  }));
}

/** The row and tags of the number `value`. */
export function ingestedNumber(
  value: number,
  range: RangeContext,
  fates: SequenceFates,
): IngestedNumber {
  const n = BigInt(value);
  const aliquot = aliquotSum(n);
  const aliquotFate = sequenceFateOf(fates, "aliquot", value);
  const quasiFate = sequenceFateOf(fates, "quasi-aliquot", value);
  const { denominator, numerator } = abundancy(n);
  const sigma = divisorSum(n);
  const unitary = divisorSum(n, "unitary");

  return {
    row: Object.assign(new NumberEntity(), {
      abundancy: Number(numerator) / Number(denominator),
      abundancyDenominator: denominator.toString(),
      abundancyNumerator: numerator.toString(),
      aliquotLength: aliquotFate.length,
      aliquotSum: aliquot.toString(),
      biUnitaryDivisorSum: divisorSum(n, "bi-unitary").toString(),
      divisorCount: Number(divisorCount(n)),
      divisorSum: sigma.toString(),
      infinitaryDivisorSum: divisorSum(n, "infinitary").toString(),
      quasiAliquotLength: quasiFate.length,
      quasiAliquotSum: (aliquot - 1n).toString(),
      unitaryAliquotSum: (unitary - n).toString(),
      unitaryDivisorCount: Number(divisorCount(n, "unitary")),
      unitaryDivisorSum: unitary.toString(),
      value: value.toString(),
    }),
    tags: new Set<string>([
      ...classify(n, range),
      aliquotFate.tag,
      FRIENDLINESS_TAG[friendliness(n, range)],
      quasiFate.tag,
    ]),
  };
}

/** Every number from 1 to `maximum`, with its row, tags and edges. */
export function numberRows(maximum: number): NumberRows {
  const range = createRangeContext(maximum);
  const fates = sequenceFates(maximum);
  const numbers: IngestedNumber[] = [];
  const divisorEdges: EdgeRow[] = [];
  const aliquotEdges: EdgeRow[] = [];

  for (let value = 1; value <= maximum; value++) {
    const n = BigInt(value);
    numbers.push(ingestedNumber(value, range, fates));
    divisorEdges.push(...divisorEdgesOf(n));
    aliquotEdges.push(...aliquotEdgesOf(n));
  }

  return { aliquotEdges, divisorEdges, numbers };
}

/** One `number_tags` row per tag each number carries, by the catalog's tag ids. */
export function numberTagsOf(
  numbers: readonly IngestedNumber[],
  tagIds: ReadonlyMap<string, string>,
): NumberTagRow[] {
  return numbers.flatMap(({ row, tags }) =>
    [...tags].map((tag) => {
      const tagId = tagIds.get(tag);
      if (tagId === undefined) {
        throw new Error(`The catalog has no row for ${tag}`);
      }

      return { tagId, value: row.value };
    }),
  );
}

// 🔏 Private Functions
