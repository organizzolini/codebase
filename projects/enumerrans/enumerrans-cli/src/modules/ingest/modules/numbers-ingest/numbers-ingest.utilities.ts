import {
  abundancy,
  aliquotSum,
  classify,
  createRangeContext,
  DEFAULT_SEQUENCE_CAPS,
  divisorCount,
  divisorSum,
  factorize,
  follow,
  followWithExceptions,
  friendliness,
  FRIENDLINESS_TAG,
} from "@codebase/enumerrans-core";
import { NumberEntity } from "@codebase/enumerrans-db";

import type {
  EdgeRow,
  IngestedNumber,
  NumberRows,
  NumberTagRow,
} from "./numbers-ingest.types";
import type {
  RangeContext,
  SequenceCaps,
  SequenceFate,
  SequenceKind,
} from "@codebase/enumerrans-core";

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

/** The fate of n's sequence. Known exceptions apply only under the caps they were measured with. */
export function fateOf(
  n: bigint,
  kind: SequenceKind,
  caps: SequenceCaps,
): SequenceFate {
  return isDefaultCaps(caps)
    ? followWithExceptions(n, kind)
    : follow(n, kind, caps);
}

/** The row and tags of the number `value`. */
export function ingestedNumber(
  value: number,
  range: RangeContext,
  caps: SequenceCaps,
): IngestedNumber {
  const n = BigInt(value);
  const aliquot = aliquotSum(n);
  const aliquotFate = fateOf(n, "aliquot", caps);
  const quasiFate = fateOf(n, "quasi-aliquot", caps);
  const { denominator, numerator } = abundancy(n);
  const sigma = divisorSum(n);
  const unitary = divisorSum(n, "unitary");

  return {
    row: Object.assign(new NumberEntity(), {
      abundancy: Number(numerator) / Number(denominator),
      abundancyDenominator: denominator.toString(),
      abundancyNumerator: numerator.toString(),
      aliquotLength: aliquotFate.capped ? null : aliquotFate.steps.length - 1,
      aliquotSum: aliquot.toString(),
      biUnitaryDivisorSum: divisorSum(n, "bi-unitary").toString(),
      divisorCount: Number(divisorCount(n)),
      divisorSum: sigma.toString(),
      infinitaryDivisorSum: divisorSum(n, "infinitary").toString(),
      quasiAliquotLength: quasiFate.capped ? null : quasiFate.steps.length - 1,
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

/** Every number from 1 to `maximum`, with its row, tags and edges, under the caps. */
export function numberRows(maximum: number, caps: SequenceCaps): NumberRows {
  const range = createRangeContext(maximum);
  const numbers: IngestedNumber[] = [];
  const divisorEdges: EdgeRow[] = [];
  const aliquotEdges: EdgeRow[] = [];

  for (let value = 1; value <= maximum; value++) {
    const n = BigInt(value);
    numbers.push(ingestedNumber(value, range, caps));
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

/** Whether caps equal the defaults by value; the known exceptions hold only under those. */
function isDefaultCaps(caps: SequenceCaps): boolean {
  return (
    caps.maxSteps === DEFAULT_SEQUENCE_CAPS.maxSteps &&
    caps.maxValue === DEFAULT_SEQUENCE_CAPS.maxValue
  );
}
