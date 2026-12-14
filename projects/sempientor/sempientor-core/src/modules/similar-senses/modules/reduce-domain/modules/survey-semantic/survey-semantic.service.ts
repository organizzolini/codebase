import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  BATCH_SIZE,
  SEMANTIC_SURVEY_MARKER,
  SURVEY_SQL,
} from "../../../../../cluster-affix-senses/modules/compose-candidates/compose-candidates.constants";
import { ReduceDomainService } from "../../reduce-domain.service";

import {
  GAP_COUNT_SQL,
  RECORDED_CELLS_SQL,
  SEMANTIC_GAPS_SQL,
  surveySemanticInputSchema,
} from "./survey-semantic.constants";
import { cellKey, onlyRow, rankEmptyCells } from "./survey-semantic.utilities";

import type {
  CellRecord,
  RankedCell,
  SurveySemanticInput,
  SurveySemanticSummary,
} from "./survey-semantic.types";
import type { EntityManager } from "typeorm";

/**
 * Surveys the empty cells of a reduced semantic space: reduces a domain to
 * named axes, cuts each into equal bins, and records the cells no sense falls
 * in as gap rows, ranked by occupied cells touching them. A rerun only adds.
 */
@Injectable()
export class SurveySemanticService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly reduceDomain: ReduceDomainService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Adds the cells the survey does not hold yet, in batches; a cell is held once, by its label. */
  private async insertGaps(
    manager: EntityManager,
    surveyId: string,
    cells: readonly RankedCell[],
  ): Promise<number> {
    const rows = await manager.query<{ cell: CellRecord }[]>(
      RECORDED_CELLS_SQL,
      [surveyId],
    );
    const recorded = new Set(rows.map(({ cell }) => cellKey(cell.bounds)));
    const missing = cells.filter(({ form }) => !recorded.has(form));

    for (let start = 0; start < missing.length; start += BATCH_SIZE) {
      const batch = missing.slice(start, start + BATCH_SIZE);

      await manager.query(SEMANTIC_GAPS_SQL, [
        surveyId,
        batch.map(({ cell }) => JSON.stringify(cell)),
        batch.map(({ rank }) => rank),
        batch.map(({ occupiedNeighbors }) => occupiedNeighbors),
      ]);
    }

    return missing.length;
  }

  // 🌎 Public Methods

  /** Records the empty cells of the reduced domain, up to the limit, and returns the counts; reruns add only cells not yet recorded. */
  async surveySemantic(
    input: SurveySemanticInput,
  ): Promise<SurveySemanticSummary> {
    const { bins, limit, ...domain } = surveySemanticInputSchema.parse(input);
    const subspace = await this.reduceDomain.reduceDomain(domain);
    const ranking = rankEmptyCells(subspace, bins, limit);
    const parameters = { ...domain, bins, survey: SEMANTIC_SURVEY_MARKER };

    return this.dataSource.transaction(async (manager) => {
      const { id: surveyId } = onlyRow(
        await manager.query<{ id: string }[]>(SURVEY_SQL, [
          JSON.stringify(parameters),
        ]),
        "The survey upsert returned no row",
      );
      const created = await this.insertGaps(manager, surveyId, ranking.ranked);
      const { count } = onlyRow(
        await manager.query<{ count: number }[]>(GAP_COUNT_SQL, [surveyId]),
        "The gap count returned no row",
      );

      return {
        axes: ranking.axes,
        candidatesCreated: created,
        candidatesExisting: ranking.ranked.length - created,
        candidatesRecorded: count,
        cells: ranking.ranked,
        cellsEmpty: ranking.empty,
        cellsOccupied: ranking.occupied,
        cellsTotal: ranking.cells,
        domainSize: subspace.points.length,
        surveyId,
        truncated: ranking.empty > limit,
      };
    });
  }
}
