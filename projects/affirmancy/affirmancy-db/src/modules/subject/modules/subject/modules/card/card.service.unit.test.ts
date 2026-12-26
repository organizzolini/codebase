import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { restoreRowLookups } from "../../../../../../../testing/row-lookups";
import { SubjectService } from "../../../../subject.service";

import { CardService } from "./card.service";

import type { EntityManager } from "typeorm";

const moduleOptions = { mocks: [SubjectService] };

describe(CardService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CardService, moduleOptions);

    expect(instance).toBeInstanceOf(CardService);
  });

  it("names the seeded row a seed links to when it is missing", async () => {
    const { instance, mock } = await buildTestingModule(
      CardService,
      moduleOptions,
    );

    mock(SubjectService).loadSubjects.mockResolvedValue(new Map());
    mock(SubjectService).seedLookups.mockResolvedValue(new Map());
    restoreRowLookups(mock(SubjectService));

    await expect(instance.seed(createMock<EntityManager>())).rejects.toThrow(
      "There is no seeded row named Fire.",
    );
  });

  it("loads while the subject service module is still undefined, as when two modules import each other", async () => {
    vi.resetModules();
    vi.doMock("../../../../subject.service", () => ({
      SubjectService: undefined,
    }));

    const { CardService: LoadedCardService } = await import("./card.service");

    expect(LoadedCardService).toBeDefined();

    vi.doUnmock("../../../../subject.service");
    vi.resetModules();
  });
});
