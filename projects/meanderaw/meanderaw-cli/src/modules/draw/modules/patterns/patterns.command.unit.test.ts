import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { MeanderawDatabaseService } from "@codebase/meanderaw-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PatternsCommand } from "./patterns.command";
import { PatternsService } from "./patterns.service";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { EntityManager } from "typeorm";

const manager = createMock<EntityManager>();

/** The command's collaborators: a database service whose transaction hands out one manager, and the step. */
const collaborators = (
  write = vi.fn<PatternsService["refreshTagsAndPatterns"]>(),
): TestingModuleOptions => ({
  providers: [
    {
      provide: MeanderawDatabaseService,
      useValue: createMock<MeanderawDatabaseService>({
        inWriteTransaction: (async (
          run: (entityManager: EntityManager) => Promise<void>,
        ): Promise<void> =>
          run(manager)) as MeanderawDatabaseService["inWriteTransaction"],
      }),
    },
    {
      provide: PatternsService,
      useValue: createMock<PatternsService>({ refreshTagsAndPatterns: write }),
    },
  ],
});

describe(PatternsCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PatternsCommand,
      collaborators(),
    );

    expect(instance).toBeInstanceOf(PatternsCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PatternsCommand, collaborators());
  });

  it("writes the patterns once, in one transaction", async () => {
    const write = vi.fn<PatternsService["refreshTagsAndPatterns"]>();
    const { instance } = await buildTestingModule(
      PatternsCommand,
      collaborators(write),
    );

    await instance.run();

    expect(write).toHaveBeenCalledExactlyOnceWith(manager);
  });
});
