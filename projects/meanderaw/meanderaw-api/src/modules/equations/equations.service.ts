import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";

import {
  AnalyticalAnswersService,
  AnalyticalIngestService,
} from "@codebase/persistence";

import { ANALYTICAL_QUERY_THREADS } from "../../meanderaw-api.constants";

import { EQUATIONS_SORT, EQUATIONS_SQL } from "./equations.constants";
import { EquationTextService } from "./modules/equation-text/equation-text.service";

import type { EquationConditionEntity } from "./modules/equation-text/equation-text.entities";
import type { EquationRow } from "./modules/equation-text/equation-text.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads the equation of each combined attribute from the DuckLake copies of the
 * expression trees, and keeps them until those change.
 */
@Injectable()
export class EquationsService {
  // 🏗 Dependency Injection

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly analyticalIngestService: AnalyticalIngestService,
    private readonly equationTextService: EquationTextService,
    analyticalAnswersService: AnalyticalAnswersService,
  ) {
    this.findAll = analyticalAnswersService.keep(dataSource, async () =>
      this.build(),
    );
  }

  // 🔐 Private Fields

  /** Every equation by its attribute's slug, rebuilt once the copies change. */
  private readonly findAll: () => Promise<
    ReadonlyMap<string, GraphQLData<EquationConditionEntity>[]>
  >;

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Every equation as the copies hold it now. */
  private async build(): Promise<
    Map<string, GraphQLData<EquationConditionEntity>[]>
  > {
    const rows = await this.analyticalIngestService.query<EquationRow>(
      this.dataSource,
      {
        sort: EQUATIONS_SORT,
        sql: EQUATIONS_SQL,
        threads: ANALYTICAL_QUERY_THREADS,
      },
    );
    return this.equationTextService.write(rows);
  }

  // 🌎 Public Methods

  /** What defines an attribute, or null for one that is measured or unknown. */
  public async findBySlug(
    slug: string,
  ): Promise<GraphQLData<EquationConditionEntity>[] | null> {
    const equations = await this.findAll();

    return equations.get(slug) ?? null;
  }
}
