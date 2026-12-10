import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  BATCH_SIZE,
  CANDIDATES_SQL,
  SEMANTIC_SURVEY_MARKER,
  SURVEY_SQL,
} from "../../../../../cluster-affix-senses/modules/compose-candidates/compose-candidates.constants";
import { onlyRow } from "../../../../../pronunciation-backfill/modules/score-wordlikeness/modules/survey-phonotactic/survey-phonotactic.utilities";
import { ReduceDomainService } from "../../reduce-domain.service";

import {
  CANDIDATE_COUNT_SQL,
  SEMANTIC_CELLS_SQL,
  surveySemanticInputSchema,
} from "./survey-semantic.constants";
import { rankEmptyCells } from "./survey-semantic.utilities";

import type {
  RankedCell,
  SurveySemanticInput,
  SurveySemanticSummary,
} from "./survey-semantic.types";
import type { EntityManager } from "typeorm";

/**
 * Surveys the empty cells of a reduced semantic space: reduces a domain to
 * named axes, cuts each into equal bins, and records the cells no sense falls
 * in as candidates, ranked by occupied cells touching them. A rerun only adds.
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

  /** Adds the cells the survey lacks, as candidates with their cells, in batches; returns how many candidates it added. */
  private async insertCells(
    manager: EntityManager,
    surveyId: string,
    cells: readonly RankedCell[],
  ): Promise<number> {
    let created = 0;

    for (let start = 0; start < cells.length; start += BATCH_SIZE) {
      const batch = cells.slice(start, start + BATCH_SIZE);
      const forms = batch.map(({ form }) => form);
      const added = await manager.query<{ id: string }[]>(CANDIDATES_SQL, [
        surveyId,
        forms,
      ]);

      await manager.query(SEMANTIC_CELLS_SQL, [
        surveyId,
        forms,
        batch.map(({ rank }) => rank),
        batch.map(({ occupiedNeighbors }) => occupiedNeighbors),
        batch.map(({ cell }) => JSON.stringify(cell)),
      ]);
      created += added.length;
    }

    return created;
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
      const created = await this.insertCells(manager, surveyId, ranking.ranked);
      const { count } = onlyRow(
        await manager.query<{ count: number }[]>(CANDIDATE_COUNT_SQL, [
          surveyId,
        ]),
        "The candidate count returned no row",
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
