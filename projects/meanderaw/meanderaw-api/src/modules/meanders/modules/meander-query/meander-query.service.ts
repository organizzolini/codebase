import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

import { GraphqlServerService } from "@codebase/interface";
import { Meander } from "@codebase/meanderaw-db";

import { MeanderAggregateService } from "../meander-aggregate/meander-aggregate.service";
import { MeanderSortService } from "../meander-sort/meander-sort.service";
import { SortDirection } from "../meander-sort/sort-direction.entities";

import { cursorSchema } from "./meander-query.constants";

import type { CompiledMeanderFilter } from "../meander-filter/meander-filter.types";
import type { SortOrder } from "../meander-sort/meander-sort.types";
import type { Cursor } from "./meander-query.types";
import type { Repository, SelectQueryBuilder } from "typeorm";

/** Builds the keyset-paged query over the meanders table, decodes cursors, and counts totals. */
@Injectable()
export class MeanderQueryService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Meander)
    private readonly meanderRepository: Repository<Meander>,
    @Inject(MeanderAggregateService)
    private readonly aggregateService: MeanderAggregateService,
    @Inject(MeanderSortService)
    private readonly sortService: MeanderSortService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Keeps the rows past a cursor in the first sort's order. */
  private applyCursor(
    query: SelectQueryBuilder<Meander>,
    cursor: Cursor | null,
    first: { expression: string | undefined; order: SortOrder | undefined },
  ): void {
    const { expression, order } = first;

    if (cursor === null || order === undefined || expression === undefined) {
      return;
    }

    const beyond = order.direction === SortDirection.DESC ? "<" : ">";

    query.andWhere(
      this.sortService.isCode(order.target)
        ? `meander.code ${beyond} :cursorCode`
        : `(${expression} ${beyond} :cursorValue OR (${expression} = :cursorValue AND meander.code > :cursorCode))`,
      { cursorCode: cursor.code, cursorValue: cursor.value },
    );
  }

  // 🌎 Public Methods

  /** The query for the rows after a cursor, in the sorts' order, then Code order. */
  buildQuery(arguments_: {
    cursor: Cursor | null;
    filter: CompiledMeanderFilter | null;
    orders: readonly SortOrder[];
  }): SelectQueryBuilder<Meander> {
    const { cursor, filter, orders } = arguments_;
    const query = this.meanderRepository.createQueryBuilder("meander");
    const expressions: string[] = [];

    for (const [index, { target }] of orders.entries()) {
      expressions.push(this.sortService.joinSort(query, index, target));
    }

    this.applyCursor(query, cursor, {
      expression: expressions[0],
      order: orders[0],
    });

    if (filter !== null) {
      query.andWhere(filter.where, filter.parameters);
    }

    for (const [index, order] of orders.entries()) {
      const column = expressions[index] ?? "meander.code";

      if (index === 0) {
        query.orderBy(column, order.direction);
      } else {
        query.addOrderBy(column, order.direction);
      }
    }

    return orders.some(({ target }) => this.sortService.isCode(target))
      ? query
      : query.addOrderBy("meander.code", "ASC");
  }

  /** Every meander the filter keeps, counted exactly: from the aggregate tables when they cover it, else from the meanders. */
  async count(filter: CompiledMeanderFilter | null): Promise<number> {
    const aggregated = await this.aggregateService.total(filter);

    if (aggregated !== null) {
      return aggregated;
    }

    const query = this.meanderRepository
      .createQueryBuilder("meander")
      .select("COUNT(*)", "total");

    if (filter !== null) {
      query.where(filter.where, filter.parameters);
    }

    const row = await query.getRawOne<{ total: string }>();

    return Number(row?.total ?? 0);
  }

  /** Reads a cursor, refusing one this API did not issue or one issued for another sort. */
  decodeCursor(
    after: null | string | undefined,
    sort: { direction: SortDirection; field: string; filter: string },
  ): Cursor | null {
    if (after === null || after === undefined) {
      return null;
    }

    let cursor: Cursor;

    try {
      cursor = this.graphqlServerService.fromCursor(after, (value) =>
        cursorSchema.parse(value),
      );
    } catch {
      throw new BadRequestException("The cursor is not valid.");
    }

    if (cursor.field !== sort.field || cursor.direction !== sort.direction) {
      throw new BadRequestException(
        "The cursor was issued for a different sort.",
      );
    }

    if (cursor.filter !== sort.filter) {
      throw new BadRequestException(
        "The cursor was issued for a different filter.",
      );
    }

    return cursor;
  }
}
