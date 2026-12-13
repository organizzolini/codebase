import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { GraphRunsService } from "../../../../../../../graph-runs/graph-runs.service";

import {
  EMPTY_LOAD_SUMMARY,
  languageSchema,
  UPSERT_FREQUENCIES_SQL,
} from "./attest-candidates.constants";
import {
  addLoadSummaries,
  parseFrequencyLine,
} from "./attest-candidates.utilities";

import type {
  LoadFrequenciesFileInput,
  LoadFrequenciesSummary,
} from "./attest-candidates.types";
import type { EntityManager } from "typeorm";

/**
 * Loads the frequency corpus a user supplies into the database, a batch of
 * lines at a time as a resumable graph run. It calls no model and no network.
 */
@Injectable()
export class AttestCandidatesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly graphRuns: GraphRunsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Upserts one corpus batch, then reports it. */
  private async commitFrequencies(
    language: string,
    lines: string[],
    manager: EntityManager,
  ): Promise<LoadFrequenciesSummary> {
    const rows = new Map<string, number>();
    let malformed = 0;

    for (const line of lines) {
      const parsed = parseFrequencyLine(line);

      if (parsed.kind === "row") {
        rows.set(parsed.word, parsed.occurrences);
      } else if (parsed.kind === "malformed") {
        malformed += 1;
      }
    }

    if (rows.size > 0) {
      await manager.query(UPSERT_FREQUENCIES_SQL, [
        language,
        [...rows.keys()],
        [...rows.values()],
      ]);
    }

    return {
      ...EMPTY_LOAD_SUMMARY,
      linesRead: lines.length,
      malformed,
      rowsWritten: rows.size,
    };
  }

  // 🌎 Public Methods

  /**
   * Loads a local corpus file after the lines already saved, skipping
   * blank and malformed ones. The thread is named by the file's name, size and
   * language, so another file starts afresh.
   */
  async loadFrequenciesFile({
    batchSize,
    language,
    path,
  }: LoadFrequenciesFileInput): Promise<LoadFrequenciesSummary> {
    const corpusLanguage = languageSchema.parse(language);
    const { results, resumedFrom } = await this.graphRuns.runFile({
      arguments: { language: corpusLanguage },
      batchSize,
      command: "load-frequencies",
      commit: async (lines) =>
        this.dataSource.transaction(async (manager) =>
          this.commitFrequencies(corpusLanguage, lines, manager),
        ),
      file: path,
    });

    return results.reduce((total, batch) => addLoadSummaries(total, batch), {
      ...EMPTY_LOAD_SUMMARY,
      resumedFrom,
    });
  }
}
