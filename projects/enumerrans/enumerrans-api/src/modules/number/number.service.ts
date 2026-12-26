import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import { NumbersService } from "../numbers/numbers.service";
import { RequestsService } from "../requests/requests.service";

import type { NumberPageEntity, SequenceEntity } from "./number.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Everything one number's page shows: its fields and tags, its divisors, its
 * aliquot sequences and the partners of its cycle.
 */
@Injectable()
export class NumberService {
  // 🏗 Dependency Injection

  constructor(
    private readonly numbersService: NumbersService,
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly requestsService: RequestsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every divisor: the number and what a walk of `divisor_edges` finds beneath it. */
  private async divisors(value: number): Promise<number[]> {
    const rows = await this.dataSource.query<{ value: string }[]>(
      `with recursive walk(value) as (
         select source from divisor_edges where target = $1::bigint
         union
         select e.source from divisor_edges e join walk w on e.target = w.value
       ) select value from walk`,
      [value],
    );

    return [...rows.map((row) => Number(row.value)), value].toSorted(
      (left, right) => left - right,
    );
  }

  /** The walk of one kind of `aliquot_edges` until a repeat or a missing target, with how it ended. */
  private async sequence(
    kind: string,
    value: number,
    maximum: number,
  ): Promise<GraphQLData<SequenceEntity>> {
    const [row] = await this.dataSource.query<{ path: string[] }[]>(
      `with recursive walk(value, path) as (
         select $1::bigint, array[$1::bigint]
         union all
         select e.target, w.path || e.target
         from walk w join aliquot_edges e on e.source = w.value and e.kind = $2
         where cardinality(array_positions(w.path, w.value)) = 1
       ) select path from walk order by cardinality(path) desc limit 1`,
      [value, kind],
    );

    return this.sequenceOf(kind, row?.path.map(Number) ?? [value], maximum);
  }

  // 🌎 Public Methods

  /**
   * The page of one number.
   * @throws a NOT_FOUND error naming a number that is not stored.
   */
  public async number(value: number): Promise<GraphQLData<NumberPageEntity>> {
    return this.requestsService.guarded(async () => {
      const [row] = await this.numbersService.rowsOf([value]);

      if (row === undefined) {
        throw this.requestsService.notFound(String(value), "number");
      }

      const [range] = await this.dataSource.query<{ maximum: string }[]>(
        `select max("value") as maximum from numbers`,
      );
      const maximum = Number(range?.maximum);
      const aliquot = await this.sequence("aliquot", value, maximum);
      const quasi = await this.sequence("quasi-aliquot", value, maximum);

      return {
        ...row,
        divisors: await this.divisors(value),
        partners: this.partnersOf(aliquot),
        sequences: [aliquot, quasi],
      };
    });
  }

  /** The other members of the cycle an aliquot sequence closes on the number it started from; none when it does not return there. */
  public partnersOf({ ending, terms }: GraphQLData<SequenceEntity>): number[] {
    const [start] = terms;

    return ending === "repeat" && terms.at(-1) === start
      ? terms.slice(1, -1).filter((term) => term !== start)
      : [];
  }

  /** A walked path as a sequence: it ends in a repeat, past the stored numbers, or at a missing next term. */
  public sequenceOf(
    kind: string,
    path: readonly number[],
    maximum: number,
  ): GraphQLData<SequenceEntity> {
    const last = path.at(-1) ?? 0;
    const ending =
      path.indexOf(last) === path.length - 1
        ? last > maximum
          ? "beyond-range"
          : "missing"
        : "repeat";

    return { ending, kind, terms: [...path] };
  }
}
