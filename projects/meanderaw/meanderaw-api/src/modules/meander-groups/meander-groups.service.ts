import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { z } from "zod";

import { Meander, MeanderCharacteristic } from "@codebase/meanderaw-db";

import { MeanderAggregateService } from "../meanders/modules/meander-aggregate/meander-aggregate.service";
import { MeanderFilterService } from "../meanders/modules/meander-filter/meander-filter.service";

import { groupByArgumentsSchema } from "./modules/meander-group-tree/meander-group-tree.constants";
import { MeanderGroupTreeService } from "./modules/meander-group-tree/meander-group-tree.service";

import type { CompiledMeanderFilter } from "../meanders/modules/meander-filter/meander-filter.types";
import type { MeanderGroupEntity } from "./modules/meander-group-tree/meander-group-tree.entities";
import type {
  GroupCount,
  GroupLevel,
} from "./modules/meander-group-tree/meander-group-tree.types";
import type { GraphQLData } from "@codebase/interface";
import type { Repository } from "typeorm";

/** Counts the meanders a filter keeps, grouped, exactly. */
@Injectable()
export class MeanderGroupsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(Meander)
    private readonly meanderRepository: Repository<Meander>,
    @Inject(MeanderFilterService)
    private readonly filterService: MeanderFilterService,
    @Inject(MeanderAggregateService)
    private readonly aggregateService: MeanderAggregateService,
    @Inject(MeanderGroupTreeService)
    private readonly treeService: MeanderGroupTreeService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Counts from the meanders themselves, one row per distinct key path. */
  private async computed(
    filter: CompiledMeanderFilter | null,
    levels: readonly GroupLevel[],
  ): Promise<{ count: number; keys: string[] }[]> {
    const query = this.meanderRepository
      .createQueryBuilder("meander")
      .select("COUNT(*)", "total");

    for (const [index, level] of levels.entries()) {
      const alias = `bridge${index}`;
      let expression = `meander.${level.kind === "shape" ? level.field : "id"}`;

      if (level.kind === "characteristic") {
        query.leftJoin(
          MeanderCharacteristic,
          alias,
          `${alias}.characteristicId = :level${index} AND ${alias}.meanderId = meander.id`,
          { [`level${index}`]: level.id },
        );
        expression = level.isBoolean
          ? `COALESCE(${alias}.value, 0) > 0`
          : `COALESCE(${alias}.value, 0)`;
      } else if (level.field === "rowsColumns") {
        expression = "CONCAT(meander.rows, 'x', meander.columns)";
      }

      query.addSelect(expression, `key${index}`).addGroupBy(`key${index}`);
    }

    if (filter !== null) {
      query.where(filter.where, filter.parameters);
    }

    const rows = await query.getRawMany<Record<string, unknown>>();

    return rows.map((row) => ({
      count: Number(row["total"]),
      keys: levels.map((_, index) => String(row[`key${index}`])),
    }));
  }

  /** Counts a single level from the aggregate tables; null when they do not cover it. */
  private async fromTables(
    filter: CompiledMeanderFilter | null,
    level: GroupLevel,
  ): Promise<GroupCount[] | null> {
    if (level.kind === "characteristic") {
      const counts = await this.aggregateService.valueCounts(filter, level);

      return counts === null
        ? null
        : [...counts].map(([value, count]) => ({
            count,
            value: level.isBoolean ? String(value > 0) : String(value),
          }));
    }

    if (level.field === "isHardcoded") {
      return null;
    }

    const counts = await this.aggregateService.shapeCounts(filter, level.field);

    return counts === null
      ? null
      : [...counts].map(([value, count]) => ({ count, value }));
  }

  // 🌎 Public Methods

  /**
   * The groups of a filter's meanders, nested by level, exactly: a lone
   * level the tables cover is read from them, the rest counted.
   */
  async group(arguments_: {
    filter?: unknown;
    groupBy: readonly { field: string }[];
  }): Promise<GraphQLData<MeanderGroupEntity>[]> {
    const parsed = groupByArgumentsSchema.safeParse(arguments_.groupBy);

    if (!parsed.success) {
      throw new BadRequestException(z.prettifyError(parsed.error));
    }

    const fields = parsed.data.map(({ field }) => field);
    const levels = await this.treeService.resolveLevels(fields);
    const filter =
      arguments_.filter === null || arguments_.filter === undefined
        ? null
        : await this.filterService.compile(arguments_.filter);
    const [only] = levels;
    const stored =
      levels.length === 1 && only !== undefined
        ? await this.fromTables(filter, only)
        : null;
    const rows =
      stored?.map(({ count, value }) => ({ count, keys: [value] })) ??
      (await this.computed(filter, levels));

    return this.treeService.nest(rows, fields);
  }
}
