import { Injectable } from "@nestjs/common";

import {
  ClassifyService,
  FRIENDLINESS_TAG,
  FriendlinessService,
  SequencesService,
  SievesService,
} from "@codebase/enumerrans-core";
import { LoggerService } from "@codebase/observability";

import { CHUNK_SIZE } from "../../ingest.constants";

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
import type { EntityManager } from "typeorm";

/** Computes and writes every number with its tags and edges. */
@Injectable()
export class NumbersIngestService {
  // 🏗 Dependency Injection

  constructor(
    private readonly classifyService: ClassifyService,
    private readonly friendlinessService: FriendlinessService,
    private readonly sequencesService: SequencesService,
    private readonly sievesService: SievesService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(NumbersIngestService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The statements that write the numbers `first` to `last`, parents first. */
  private chunkStatements(
    source: NumberSource,
    tagIds: ReadonlyMap<string, string>,
    chunk: { readonly first: number; readonly last: number },
  ): Statement[] {
    const rows = this.numberRows(source, chunk.first, chunk.last);

    return [
      this.syncStatement(
        NUMBERS_TABLE,
        rows.numbers.map(({ row }) => row),
        chunk,
      ),
      this.syncStatement(
        NUMBER_TAGS_TABLE,
        this.numberTagsOf(rows.numbers, tagIds),
        chunk,
      ),
      this.syncStatement(DIVISOR_EDGES_TABLE, rows.divisorEdges, chunk),
      this.syncStatement(ALIQUOT_EDGES_TABLE, rows.aliquotEdges, chunk),
    ];
  }

  /** The greatest common divisor of two positive integers. */
  private gcd(a: number, b: number): number {
    return b === 0 ? a : this.gcd(b, a % b);
  }

  /** The statement for one table's rows: an array a column, then the range. */
  private syncStatement<Row>(
    table: ChunkTable<Row>,
    rows: readonly Row[],
    chunk: { readonly first: number; readonly last: number },
  ): Statement {
    const arrays = table.columns.map((column) =>
      rows.map((row) => row[column[2]]),
    );

    return {
      parameters: [...arrays, chunk.first, chunk.last],
      sql: this.syncChunkSql(table),
    };
  }

  /** The entry at index of a table that every caller keeps in range. */
  private valueAt(table: ArrayLike<number>, index: number): number {
    const entry = table[index];
    if (entry === undefined) {
      throw new RangeError(`index ${index} is outside the table`);
    }

    return entry;
  }

  // 🌎 Public Methods

  /** The next term of each sequence kind, unless it is 0 or less. */
  public aliquotEdgesOf(value: number, range: RangeContext): EdgeRow[] {
    const aliquot = this.valueAt(range.sigma, value) - value;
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

  /** Builds what every number up to `maximum` is computed from. */
  compute(maximum: number): NumberSource {
    return this.numberSource(maximum);
  }

  /** One edge from n / p to n for each distinct prime p dividing n. */
  public divisorEdgesOf(value: number, range: RangeContext): EdgeRow[] {
    return this.sievesService
      .primeDivisors(value, range.smallestPrime)
      .map((prime) => ({
        source: (value / prime).toString(),
        target: value.toString(),
      }));
  }

  /** The row and tags of the number `value`, read from the source's tables. */
  public ingestedNumber(value: number, source: NumberSource): IngestedNumber {
    const { fates, range } = source;
    const n = BigInt(value);
    const sigma = this.valueAt(range.sigma, value);
    const unitary = this.valueAt(range.unitarySigma, value);
    const common = this.gcd(sigma, value);
    const aliquotFate = this.sequencesService.sequenceFateOf(
      fates,
      "aliquot",
      value,
    );
    const quasiFate = this.sequencesService.sequenceFateOf(
      fates,
      "quasi-aliquot",
      value,
    );

    return {
      row: {
        abundancy: sigma / common / (value / common),
        abundancyDenominator: (value / common).toString(),
        abundancyNumerator: (sigma / common).toString(),
        aliquotLength: aliquotFate.length,
        aliquotSum: (sigma - value).toString(),
        biUnitaryDivisorSum: this.valueAt(
          range.biUnitarySigma,
          value,
        ).toString(),
        divisorCount: this.valueAt(range.divisorCount, value),
        divisorSum: sigma.toString(),
        infinitaryDivisorSum: this.valueAt(
          range.infinitarySigma,
          value,
        ).toString(),
        quasiAliquotLength: quasiFate.length,
        quasiAliquotSum: (sigma - value - 1).toString(),
        unitaryAliquotSum: (unitary - value).toString(),
        // One unitary divisor for each set of its distinct primes.
        unitaryDivisorCount:
          2 **
          this.sievesService.primeDivisors(value, range.smallestPrime).length,
        unitaryDivisorSum: unitary.toString(),
        value: value.toString(),
      },
      tags: new Set<string>([
        ...this.classifyService.classify(n, range),
        aliquotFate.tag,
        FRIENDLINESS_TAG[this.friendlinessService.friendliness(n, range)],
        quasiFate.tag,
      ]),
    };
  }

  /** The numbers from `first` to `last`, with their tags and edges. */
  public numberRows(
    source: NumberSource,
    first: number,
    last: number,
  ): NumberRows {
    const numbers: IngestedNumber[] = [];
    const divisorEdges: EdgeRow[] = [];
    const aliquotEdges: EdgeRow[] = [];

    for (let value = first; value <= last; value++) {
      numbers.push(this.ingestedNumber(value, source));
      divisorEdges.push(...this.divisorEdgesOf(value, source.range));
      aliquotEdges.push(...this.aliquotEdgesOf(value, source.range));
    }

    return { aliquotEdges, divisorEdges, numbers };
  }

  /** What chunks up to `maximum` read. Throws a RangeError past the published fates. */
  public numberSource(maximum: number): NumberSource {
    return {
      fates: this.sequencesService.sequenceFates(maximum),
      maximum,
      range: this.classifyService.createRangeContext(maximum),
    };
  }

  /** One `number_tags` row per tag each number carries, by the catalog's tag ids. */
  public numberTagsOf(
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
  public syncChunkSql<Row>(table: ChunkTable<Row>): string {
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

  /** Makes the numbers, tags and edges match `source`, without blocking readers. */
  async write(
    manager: EntityManager,
    source: NumberSource,
    tagIds: ReadonlyMap<string, string>,
  ): Promise<void> {
    const { maximum } = source;
    // Edges before the numbers they reference.
    for (const { name, rangeColumn } of [
      ALIQUOT_EDGES_TABLE,
      DIVISOR_EDGES_TABLE,
      NUMBER_TAGS_TABLE,
      NUMBERS_TABLE,
    ]) {
      await manager.query(
        `delete from ${name} where ${rangeColumn} not between 1 and $1`,
        [maximum],
      );
    }

    for (let first = 1; first <= maximum; first += CHUNK_SIZE) {
      const last = Math.min(first + CHUNK_SIZE - 1, maximum);
      const statements = this.chunkStatements(source, tagIds, { first, last });
      for (const { parameters, sql } of statements) {
        await manager.query(sql, [...parameters]);
      }
    }
  }
}
