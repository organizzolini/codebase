import { Injectable } from "@nestjs/common";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import {
  EMPTY_LOAD_SUMMARY,
  frequencyRowSchema,
  languageSchema,
  UPSERT_FREQUENCIES_SQL,
} from "./load-frequencies.constants";

import type {
  LoadFrequenciesFileInput,
  LoadFrequenciesSummary,
  ParsedFrequencyLine,
} from "./load-frequencies.types";
import type { EntityManager } from "typeorm";

/**
 * Loads the frequency corpus a user supplies into the database, a batch of
 * lines at a time as a resumable graph run. It calls no model and no network.
 */
@Injectable()
export class LoadFrequenciesService {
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
      const parsed = this.parseFrequencyLine(line);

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

  /** The two runs' counts added; the resume point stays the first's. */
  addLoadSummaries(
    first: LoadFrequenciesSummary,
    second: LoadFrequenciesSummary,
  ): LoadFrequenciesSummary {
    return {
      linesRead: first.linesRead + second.linesRead,
      malformed: first.malformed + second.malformed,
      resumedFrom: first.resumedFrom,
      rowsWritten: first.rowsWritten + second.rowsWritten,
    };
  }

  /**
   * Loads a local corpus file after the lines already saved, skipping blank and
   * malformed ones. A changed file or language starts afresh.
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

    return results.reduce(
      (total, batch) => this.addLoadSummaries(total, batch),
      {
        ...EMPTY_LOAD_SUMMARY,
        resumedFrom,
      },
    );
  }

  /** Reads one line as a word and its count; anything else is `malformed`, never an error. */
  parseFrequencyLine(line: string): ParsedFrequencyLine {
    if (line.trim() === "") {
      return { kind: "blank" };
    }

    const [word, occurrences, ...rest] = line.split("\t");
    const row = frequencyRowSchema.safeParse({
      occurrences: occurrences?.trim(),
      word,
    });

    return row.success && rest.length === 0
      ? { kind: "row", ...row.data }
      : { kind: "malformed" };
  }
}
