import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { SURVEY_COUNTS_SQL } from "./render-summaries.constants";
import { renderSummaries } from "./render-summaries.utilities";

import type { RenderedSummaries, SurveyCounts } from "./render-summaries.types";

/**
 * Renders one Markdown summary per survey, with how many candidates it
 * generated and how each assay narrowed them, and an index of the surveys. It
 * only reads the database, and its text holds no time or id, so the same data renders the same text.
 */
@Injectable()
export class RenderSummariesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The index and every survey's summary as files; no survey gives an index that says so. */
  async renderSummaries(): Promise<RenderedSummaries> {
    return renderSummaries(
      await this.dataSource.query<SurveyCounts[]>(SURVEY_COUNTS_SQL),
    );
  }
}
