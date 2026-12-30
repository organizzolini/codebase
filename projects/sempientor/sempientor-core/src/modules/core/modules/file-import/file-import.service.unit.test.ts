import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { GraphRunsService } from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { FileImportService } from "./file-import.service";

import type { EntityManager } from "typeorm";

const EMPTY = { linesRead: 0, malformed: 0, resumedFrom: 0 };

/** The service over a run that gives these batches of lines, from line 7. */
async function importing(batches: string[][]): Promise<{
  manager: EntityManager;
  mocks: { graphRuns: GraphRunsService };
  service: FileImportService;
}> {
  const { instance, mock } = await buildTestingModule(FileImportService, {
    mocks: [DataSource, GraphRunsService],
  });
  const manager = createMock<EntityManager>();
  const graphRuns = mock(GraphRunsService);

  mock(DataSource).transaction.mockImplementation(async (work: unknown) =>
    (work as (given: EntityManager) => Promise<unknown>)(manager),
  );
  graphRuns.runFile.mockImplementation(async ({ commit }) => ({
    results: await Promise.all(batches.map(async (lines) => commit(lines))),
    resumedFrom: 7,
  }));

  return { manager, mocks: { graphRuns }, service: instance };
}

describe(FileImportService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(FileImportService, {
      mocks: [DataSource, GraphRunsService],
    });

    expect(instance).toBeInstanceOf(FileImportService);
  });

  it("adds the batches' counts and gives the run's resume point", async () => {
    const { service } = await importing([["a", "b"], ["c"]]);

    await expect(
      service.importFile({
        command: "ingest",
        commit: async (lines) => {
          await Promise.resolve();

          return { ...EMPTY, linesRead: lines.length, malformed: 1 };
        },
        empty: EMPTY,
        file: "words.jsonl",
      }),
    ).resolves.toStrictEqual({ linesRead: 3, malformed: 2, resumedFrom: 7 });
  });

  it("gives empty counts when nothing is left to read", async () => {
    const { service } = await importing([]);

    await expect(
      service.importFile({
        command: "ingest",
        commit: vi.fn(),
        empty: EMPTY,
        file: "words.jsonl",
      }),
    ).resolves.toStrictEqual({ ...EMPTY, resumedFrom: 7 });
  });

  it("commits each batch in a transaction, and passes the run what names it", async () => {
    const { manager, mocks, service } = await importing([["a"]]);
    const commit = vi.fn().mockResolvedValue(EMPTY);

    await service.importFile({
      arguments: { language: "en" },
      batchSize: 5,
      command: "load-frequencies",
      commit,
      empty: EMPTY,
      file: "corpus.tsv",
    });

    expect(commit).toHaveBeenCalledExactlyOnceWith(["a"], manager);
    expect(mocks.graphRuns.runFile).toHaveBeenCalledExactlyOnceWith({
      arguments: { language: "en" },
      batchSize: 5,
      command: "load-frequencies",
      commit: expect.any(Function),
      file: "corpus.tsv",
    });
  });
});
