import { createMock } from "@golevelup/ts-vitest";
import { DataSource } from "typeorm";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { GenerationService } from "./generation.service";

import type { Affirmation } from "./modules/affirmation/affirmation.entities";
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

  it("saves one row per text, numbered from 1, and returns the ids the database assigned", async () => {
    const { instance, mock } = await buildTestingModule(
      GenerationService,
      moduleOptions,
    );
    const save = vi
      .fn<(entities: DeepPartial<Affirmation>[]) => Promise<Affirmation[]>>()
      .mockResolvedValue([
        createMock<Affirmation>({ id: "affirmation-1" }),
        createMock<Affirmation>({ id: "affirmation-2" }),
      ]);

    mock(DataSource).getRepository.mockReturnValue(
      createMock<Repository<Affirmation>>({
        existsBy: vi.fn<() => Promise<boolean>>().mockResolvedValue(true),
        save,
      }),
    );

    await expect(
      instance.addAffirmations(
        { subjectId: "subject-1", subjectType: "body-region" },
        "thread-1",
        {
          grammarId: "grammar-1",
          texts: ["I rest", "I breathe"],
        },
      ),
    ).resolves.toStrictEqual(["affirmation-1", "affirmation-2"]);
    expect(save).toHaveBeenCalledWith([
      {
        grammar: { id: "grammar-1" },
        rank: 1,
        subjectId: "subject-1",
        subjectType: "body-region",
        text: "I rest",
        threadId: "thread-1",
      },
      {
        grammar: { id: "grammar-1" },
        rank: 2,
        subjectId: "subject-1",
        subjectType: "body-region",
        text: "I breathe",
        threadId: "thread-1",
      },
    ]);
  });

  it("refuses a subject its table does not hold, saving nothing", async () => {
    const { instance, mock } = await buildTestingModule(
      GenerationService,
      moduleOptions,
    );
    const save = vi.fn<() => Promise<Affirmation[]>>();

    mock(DataSource).getRepository.mockReturnValue(
      createMock<Repository<Affirmation>>({
        existsBy: vi.fn<() => Promise<boolean>>().mockResolvedValue(false),
        save,
      }),
    );

    await expect(
      instance.addAffirmations(
        { subjectId: "subject-1", subjectType: "body-region" },
        "thread-1",
        { grammarId: "grammar-1", texts: ["I rest"] },
      ),
    ).rejects.toThrow("There is no body-region with the id subject-1.");
    expect(save).not.toHaveBeenCalled();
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
