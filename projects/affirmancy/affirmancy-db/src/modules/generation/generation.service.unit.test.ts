import { createMock } from "@golevelup/ts-vitest";
import { DataSource } from "typeorm";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GenerationService } from "./generation.service";

import type { GenerationRun } from "./modules/generation-run/generation-run.entity";
import type { DeepPartial, Repository } from "typeorm";

const moduleOptions = { mocks: [DataSource] };

describe(GenerationService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      GenerationService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(GenerationService);
  });

  it("returns the id the database assigned to a new run", async () => {
    const { instance, mock } = await buildTestingModule(
      GenerationService,
      moduleOptions,
    );
    const save = vi
      .fn<(entity: DeepPartial<GenerationRun>) => Promise<GenerationRun>>()
      .mockResolvedValue(createMock<GenerationRun>({ id: "run-1" }));

    mock(DataSource).getRepository.mockReturnValue(
      createMock<Repository<GenerationRun>>({ save }),
    );

    await expect(
      instance.createRun({ kind: "semantic", subjectId: "subject-1" }),
    ).resolves.toBe("run-1");
    expect(save).toHaveBeenCalledWith({
      kind: "semantic",
      subject: { id: "subject-1" },
    });
  });

  it("loads while typeorm's data source is still undefined, as when two modules import each other", async () => {
    vi.resetModules();
    vi.doMock("typeorm", async (importOriginal) => ({
      ...(await importOriginal<Record<string, unknown>>()),
      DataSource: undefined,
    }));

    const { GenerationService: LoadedGenerationService } =
      await import("./generation.service");

    expect(LoadedGenerationService).toBeDefined();

    vi.doUnmock("typeorm");
    vi.resetModules();
  });
});
