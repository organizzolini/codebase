import { Inject, Injectable } from "@nestjs/common";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";

import type { ImportFileInput } from "./file-import.types";

/**
 * Imports a file into the database as a resumable graph run, each batch of
 * lines in a transaction of its own, and adds up what the batches counted.
 */
@Injectable()
export class FileImportService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(DataSource) private readonly dataSource: DataSource,
    @Inject(GraphRunsService) private readonly graphRuns: GraphRunsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Imports a local file after the lines already saved; a changed file starts
   * afresh. Gives the batches' counts added, and where it resumed.
   */
  async importFile<Count extends string>({
    commit,
    empty,
    ...run
  }: ImportFileInput<Count>): Promise<Record<Count, number>> {
    const { results, resumedFrom } = await this.graphRuns.runFile({
      ...run,
      commit: async (lines) =>
        this.dataSource.transaction(async (manager) => commit(lines, manager)),
    });
    const total: Record<Count, number> = { ...empty };

    for (const result of results) {
      for (const name in total) {
        total[name] += result[name];
      }
    }

    return { ...total, resumedFrom };
  }
}
