import {
  classify,
  createRangeContext,
  friendliness,
  FRIENDLINESS_TAG,
  primeDivisors,
  sequenceFateOf,
  sequenceFates,
} from "@codebase/enumerrans-core";

import {
  ALIQUOT_EDGES_TABLE,
  DIVISOR_EDGES_TABLE,
  NUMBER_TAGS_TABLE,
  NUMBERS_TABLE,
} from "./numbers-ingest.constants";

import type {
  ChunkTable,
  EdgeRow,
  IngestedNumber,
  NumberRows,
  NumberSource,
  NumberTagRow,
  Statement,
} from "./numbers-ingest.types";
import type { RangeContext } from "@codebase/enumerrans-core";

// 🌎 Public Functions

/** The next term of each sequence kind, unless it is 0 or less. */
export function aliquotEdgesOf(value: number, range: RangeContext): EdgeRow[] {
  const aliquot = valueAt(range.sigma, value) - value;
  const targets: [string, number][] = [
    ["aliquot", aliquot],
    ["quasi-aliquot", aliquot - 1],
  ];

  return targets
    .filter(([, target]) => target > 0)
    .map(([kind, target]) => ({
      kind,
      source: value.toString(),
      target: target.toString(),
    }));
}

/** The statements that write the numbers `first` to `last`, parents first. */
export function chunkStatements(
  source: NumberSource,
  tagIds: ReadonlyMap<string, string>,
  chunk: { readonly first: number; readonly last: number },
): Statement[] {
  const rows = numberRows(source, chunk.first, chunk.last);

  return [
    syncStatement(
      NUMBERS_TABLE,
      rows.numbers.map(({ row }) => row),
      chunk,
    ),
    syncStatement(NUMBER_TAGS_TABLE, numberTagsOf(rows.numbers, tagIds), chunk),
    syncStatement(DIVISOR_EDGES_TABLE, rows.divisorEdges, chunk),
    syncStatement(ALIQUOT_EDGES_TABLE, rows.aliquotEdges, chunk),
  ];
}

/** One edge from n / p to n for each distinct prime p dividing n. */
export function divisorEdgesOf(value: number, range: RangeContext): EdgeRow[] {
  return primeDivisors(value, range.smallestPrime).map((prime) => ({
    source: (value / prime).toString(),
    target: value.toString(),
  }));
}

/** The row and tags of the number `value`, read from the source's tables. */
export function ingestedNumber(
  value: number,
  source: NumberSource,
): IngestedNumber {
  const { fates, range } = source;
  const n = BigInt(value);
  const sigma = valueAt(range.sigma, value);
  const unitary = valueAt(range.unitarySigma, value);
  const common = gcd(sigma, value);
  const aliquotFate = sequenceFateOf(fates, "aliquot", value);
  const quasiFate = sequenceFateOf(fates, "quasi-aliquot", value);

  return {
    row: {
      abundancy: sigma / common / (value / common),
      abundancyDenominator: (value / common).toString(),
      abundancyNumerator: (sigma / common).toString(),
      aliquotLength: aliquotFate.length,
      aliquotSum: (sigma - value).toString(),
      biUnitaryDivisorSum: valueAt(range.biUnitarySigma, value).toString(),
      divisorCount: valueAt(range.divisorCount, value),
      divisorSum: sigma.toString(),
      infinitaryDivisorSum: valueAt(range.infinitarySigma, value).toString(),
      quasiAliquotLength: quasiFate.length,
      quasiAliquotSum: (sigma - value - 1).toString(),
      unitaryAliquotSum: (unitary - value).toString(),
      // One unitary divisor for each set of its distinct primes.
      unitaryDivisorCount:
        2 ** primeDivisors(value, range.smallestPrime).length,
      unitaryDivisorSum: unitary.toString(),
      value: value.toString(),
    },
    tags: new Set<string>([
      ...classify(n, range),
      aliquotFate.tag,
      FRIENDLINESS_TAG[friendliness(n, range)],
      quasiFate.tag,
    ]),
  };
}

/** The numbers from `first` to `last`, with their tags and edges. */
export function numberRows(
  source: NumberSource,
  first: number,
  last: number,
): NumberRows {
  const numbers: IngestedNumber[] = [];
  const divisorEdges: EdgeRow[] = [];
  const aliquotEdges: EdgeRow[] = [];

  for (let value = first; value <= last; value++) {
    numbers.push(ingestedNumber(value, source));
    divisorEdges.push(...divisorEdgesOf(value, source.range));
    aliquotEdges.push(...aliquotEdgesOf(value, source.range));
  }

  return { aliquotEdges, divisorEdges, numbers };
}

/** What chunks up to `maximum` read. Throws a RangeError past the published fates. */
export function numberSource(maximum: number): NumberSource {
  return {
    fates: sequenceFates(maximum),
    maximum,
    range: createRangeContext(maximum),
  };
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

/** Makes `table` hold exactly the sent rows between two numbers, writing only differences. */
export function syncChunkSql<Row>(table: ChunkTable<Row>): string {
  const { columns, key, name, rangeColumn } = table;
  const all = columns.map(([column]) => column).join(", ");
  const keys = key.join(", ");
  const arrays = columns
    .map(([, type], index) => `$${index + 1}::${type}[]`)
    .join(", ");
  const range = `$${columns.length + 1} and $${columns.length + 2}`;
  const updates = columns
    .filter(([column]) => !key.includes(column))
    .map(([column]) => `${column} = excluded.${column}`)
    .join(", ");

  return `
    with wanted as materialized (select * from unnest(${arrays}) as rows(${all})),
    existing as materialized (select ${all} from ${name} where ${rangeColumn} between ${range}),
    stale as (
      delete from ${name} as held
      using (select ${keys} from existing except select ${keys} from wanted) as gone
      where ${key.map((column) => `held.${column} = gone.${column}`).join(" and ")}
    )
    insert into ${name} (${all})
    select * from wanted except select * from existing
    on conflict (${keys}) do ${updates === "" ? "nothing" : `update set ${updates}`}`;
}

// 🔏 Private Functions

/** The greatest common divisor of two positive integers. */
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

/** The statement for one table's rows: an array a column, then the range. */
function syncStatement<Row>(
  table: ChunkTable<Row>,
  rows: readonly Row[],
  chunk: { readonly first: number; readonly last: number },
): Statement {
  const arrays = table.columns.map((column) =>
    rows.map((row) => row[column[2]]),
  );

  return {
    parameters: [...arrays, chunk.first, chunk.last],
    sql: syncChunkSql(table),
  };
}

/** The entry at index of a table that every caller keeps in range. */
function valueAt(table: ArrayLike<number>, index: number): number {
  const entry = table[index];
  if (entry === undefined) {
    throw new RangeError(`index ${index} is outside the table`);
  }

  return entry;
}
