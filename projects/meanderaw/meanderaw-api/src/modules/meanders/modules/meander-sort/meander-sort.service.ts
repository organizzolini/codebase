import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";

import { Characteristic, MeanderCharacteristic } from "@codebase/meanderaw-db";

import { SHAPE_SORT_FIELDS } from "./meander-sort.constants";
import { SortDirection } from "./sort-direction.entities";

import type { MeanderSortInput } from "./meander-sort.entities";
import type { SortOrder, SortTarget, SortValue } from "./meander-sort.types";
import type { Meander } from "@codebase/meanderaw-db";
import type { Repository, SelectQueryBuilder } from "typeorm";

/** Reads the sorts a query names, and joins the bridges they order by. */
@Injectable()
export class MeanderSortService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Characteristic)
    private readonly characteristicRepository: Repository<Characteristic>,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reads what the sort names, refusing a field that is neither shape nor characteristic. */
  private async resolveTarget(sort: MeanderSortInput): Promise<SortTarget> {
    const column = SHAPE_SORT_FIELDS.find((field) => field === sort.field);

    if (column !== undefined) {
      return { column, kind: "shape" };
    }

    const characteristic = await this.characteristicRepository.findOneBy({
      key: sort.field,
    });

    if (characteristic === null) {
      throw new BadRequestException(`Cannot sort by "${sort.field}".`);
    }

    return { characteristicId: characteristic.id, kind: "characteristic" };
  }

  // 🌎 Public Methods

  /** Whether the sort orders by the Code itself, which no tie can follow. */
  isCode(target: SortTarget): boolean {
    return target.kind === "shape" && target.column === "code";
  }

  /** The SQL a sort target orders by, joining its bridge when it needs one. */
  joinSort(
    query: SelectQueryBuilder<Meander>,
    index: number,
    target: SortOrder["target"],
  ): string {
    if (target.kind === "shape") {
      return `meander.${target.column}`;
    }

    const expression = `COALESCE(bridge${index}.value, 0)`;

    query
      .leftJoin(
        MeanderCharacteristic,
        `bridge${index}`,
        `bridge${index}.characteristicId = :characteristicId${index} AND bridge${index}.meanderId = meander.id`,
        { [`characteristicId${index}`]: target.characteristicId },
      )
      .addSelect(expression, `sort_value${index}`);

    return expression;
  }

  /** The orders the sorts name, or Code order alone when none is named. */
  async resolveOrders(
    sorts: readonly MeanderSortInput[],
  ): Promise<SortOrder[]> {
    const orders: SortOrder[] = [];

    for (const entry of sorts) {
      orders.push({
        direction: entry.direction,
        target: await this.resolveTarget(entry),
      });
    }

    return orders.length === 0
      ? [
          {
            direction: SortDirection.ASC,
            target: { column: "code", kind: "shape" },
          },
        ]
      : orders;
  }

  /** The value a cursor holds for one row: its own column, or the joined characteristic. */
  sortValue(
    meander: Meander,
    target: SortTarget,
    joined: SortValue | undefined,
  ): null | SortValue | undefined {
    if (target.kind === "shape") {
      return meander[target.column];
    }

    return joined;
  }
}
