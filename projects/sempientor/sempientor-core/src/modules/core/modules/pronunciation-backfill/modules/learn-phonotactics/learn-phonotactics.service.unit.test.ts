import { describe, expect, it, vi } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import {
  buildTestingModule,
  expectModuleExports,
} from "@codebase/testing/nestjs";

import { LearnPhonotacticsModule } from "./learn-phonotactics.module";
import { LearnPhonotacticsService } from "./learn-phonotactics.service";

import type { EntityManager } from "typeorm";

describe(LearnPhonotacticsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LearnPhonotacticsService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(LearnPhonotacticsService);
  });

  it("fails clearly when a counting statement returns no row", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      LearnPhonotacticsService,
      { mocks: [DataSource] },
    );
    // An empty transcription page, then no row from the first count.
    const query = vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([]);

    mock(DataSource).transaction.mockImplementation(
      async (
        _isolation: string,
        run: (manager: EntityManager) => Promise<unknown>,
      ) => run({ query } as unknown as EntityManager),
    );

    await expect(instance.learnPhonotactics()).rejects.toThrow(
      "A counting statement returned no row",
    );
  });

  describe(LearnPhonotacticsModule, () => {
    it("exports the service", () => {
      expectModuleExports(LearnPhonotacticsModule, LearnPhonotacticsService);
    });
  });
});
