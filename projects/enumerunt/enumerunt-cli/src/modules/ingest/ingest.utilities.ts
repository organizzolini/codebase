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
  METRICS,
  TAGS,
} from "@codebase/enumerunt-core";
import { NumberEntity } from "@codebase/enumerunt-db";

import { FIELD_PROPERTY } from "./ingest.constants";

import type {
  CatalogIds,
  EdgeRow,
  ExpressionNode,
  FilterRow,
  GroupSpec,
  IngestedNumber,
  MetricSpec,
  NumberRows,
} from "./ingest.types";
import type {
  RangeContext,
  SequenceCaps,
  SequenceFate,
  SequenceKind,
} from "@codebase/enumerunt-core";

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

/** Every metric's expression nodes, in the order they are written. */
export function allExpressionNodes(): ExpressionNode[] {
  return METRICS.flatMap((metric) => expressionNodesOf(metric));
}

/** The bucket a number falls in, or null when the group does not read it. */
export function bucketKey(
  group: GroupSpec,
  row: NumberEntity,
  width: number,
): null | number {
  if (group.kind === "number-range") {
    return Math.floor(round(Number(row.value) / width));
  }

  const field = group.field;
  if (field === undefined) return null;

  const raw = row[FIELD_PROPERTY[field]];
  if (raw === null || raw === undefined) return null;

  return group.kind === "field-value"
    ? Number(raw)
    : Math.floor(round(Number(raw) / width));
}

/** The filter of one bucket: its value, or its `[start, end)` range. */
export function bucketRow(options: {
  readonly group: GroupSpec;
  readonly groupId: string;
  readonly key: number;
  readonly members: readonly number[];
  readonly width: number;
}): FilterRow {
  const { group, groupId, key, members, width } = options;
  if (group.kind === "field-value") {
    return {
      end: null,
      groupId,
      isHeading: true,
      members,
      slug: String(key),
      start: null,
      tagId: null,
      value: key,
    };
  }

  const start = round(key * width);
  const end = round(start + width);
  // Numbers start at 1, so a number range's first bucket reads 1-9, not 0-9.
  const low = group.kind === "number-range" ? Math.max(start, 1) : start;

  return {
    end,
    groupId,
    isHeading: true,
    members,
    slug: rangeSlug(low, end, width),
    start,
    tagId: null,
    value: null,
  };
}

/** The slugs of the tags that list `slug` as a parent. */
export function childrenOf(slug: string): string[] {
  return TAGS.filter(({ parents }) =>
    (parents as readonly string[]).includes(slug),
  ).map(({ slug: child }) => child);
}

/** The slugs of every tag beneath `slug`, each once, however many parents it has. */
export function descendantsOf(slug: string): string[] {
  const found = new Set<string>();
  const visit = (current: string): void => {
    for (const child of childrenOf(current)) {
      found.add(child);
      visit(child);
    }
  };
  visit(slug);

  return [...found];
}

/** One edge from n / p to n for each distinct prime p dividing n. */
export function divisorEdgesOf(n: bigint): EdgeRow[] {
  return [...factorize(n).keys()].map((prime) => ({
    source: (n / prime).toString(),
    target: n.toString(),
  }));
}

/** Every node of a metric's expression, parents before their operands, with its path. */
export function expressionNodesOf(metric: MetricSpec): ExpressionNode[] {
  const nodes: ExpressionNode[] = [];
  const visit = (step: {
    readonly node: MetricSpec["expression"];
    readonly parentPath: null | string;
    readonly path: string;
    readonly position: number;
  }): void => {
    const { node, parentPath, path, position } = step;
    if (node.kind === "measure") {
      nodes.push({
        kind: "measure",
        measure: node.measure,
        operator: null,
        parentPath,
        path,
        position,
      });
      return;
    }

    nodes.push({
      kind: "operator",
      measure: null,
      operator: node.operator,
      parentPath,
      path,
      position,
    });
    node.operands.forEach((operand, index) => {
      visit({
        node: operand,
        parentPath: path,
        path: `${path}/${index}`,
        position: index,
      });
    });
  };
  visit({
    node: metric.expression,
    parentPath: null,
    path: metric.slug,
    position: 0,
  });

  return nodes;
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

/** One filter per tag beneath a group's root, its children the headings, or per non-empty bucket. */
export function filterRowsOf(options: {
  readonly group: GroupSpec;
  readonly groupId: string;
  readonly ids: CatalogIds;
  readonly membersByTag: ReadonlyMap<string, readonly number[]>;
  readonly numbers: readonly IngestedNumber[];
}): FilterRow[] {
  const { group, groupId, ids, membersByTag, numbers } = options;
  if (group.kind === "tag") {
    if (group.tag === undefined) return [];

    const beneath = descendantsOf(group.tag);
    const children = childrenOf(group.tag);

    return (beneath.length === 0 ? [group.tag] : beneath).map((tag) => ({
      end: null,
      groupId,
      isHeading: beneath.length === 0 || children.includes(tag),
      members: membersBeneath(tag, membersByTag),
      slug: tag,
      start: null,
      tagId: ids.tags.get(tag) ?? null,
      value: null,
    }));
  }

  const width = group.width ?? 1;
  const buckets = new Map<number, number[]>();
  for (const { row } of numbers) {
    const key = bucketKey(group, row, width);
    if (key === null) continue;

    const list = buckets.get(key) ?? [];
    list.push(Number(row.value));
    buckets.set(key, list);
  }

  return [...buckets].map(([key, members]) =>
    bucketRow({ group, groupId, key, members, width }),
  );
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

/** The numbers carrying `slug` or any tag beneath it, ascending. */
export function membersBeneath(
  slug: string,
  membersByTag: ReadonlyMap<string, readonly number[]>,
): number[] {
  const members = new Set<number>();
  const visit = (current: string): void => {
    for (const member of membersByTag.get(current) ?? []) {
      members.add(member);
    }
    for (const child of childrenOf(current)) visit(child);
  };
  visit(slug);

  return [...members].toSorted((a, b) => a - b);
}

/** Each tag's numbers, from the tags every number carries. */
export function membersByTagOf(
  numbers: readonly IngestedNumber[],
): Map<string, number[]> {
  const membersByTag = new Map<string, number[]>();
  for (const { row, tags } of numbers) {
    for (const tag of tags) {
      const list = membersByTag.get(tag) ?? [];
      list.push(Number(row.value));
      membersByTag.set(tag, list);
    }
  }

  return membersByTag;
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

// 🔏 Private Functions

/** Whether caps equal the defaults by value; the known exceptions hold only under those. */
function isDefaultCaps(caps: SequenceCaps): boolean {
  return (
    caps.maxSteps === DEFAULT_SEQUENCE_CAPS.maxSteps &&
    caps.maxValue === DEFAULT_SEQUENCE_CAPS.maxValue
  );
}

/** The range slug: `1000-1099` for an integer width, else its start, dots as dashes. */
function rangeSlug(start: number, end: number, width: number): string {
  if (Number.isInteger(width)) return `${start}-${end - 1}`;

  const decimals = String(width).replace(/^\d*\.?/, "").length;
  return start.toFixed(decimals).replace(".", "-");
}

/** Rounds to nine decimals, so a float edge like 0.30000000000000004 is 0.3. */
function round(value: number): number {
  return Math.round(value * 1e9) / 1e9;
}
