import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { restoreRowLookups } from "../../../../../../../testing/row-lookups";
import { statingColumns } from "../../../../../../../testing/stating-columns";
import { SubjectService } from "../../../../subject.service";

import { KabbalahService } from "./kabbalah.service";

import type { EntityManager } from "typeorm";

const moduleOptions = { mocks: [SubjectService] };

describe(KabbalahService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      KabbalahService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(KabbalahService);
  });

  it("names the seeded row a seed links to when it is missing", async () => {
    const { instance, mock } = await buildTestingModule(
      KabbalahService,
      moduleOptions,
    );

    mock(SubjectService).loadSubjects.mockResolvedValue(new Map());
    mock(SubjectService).seedSubjects.mockImplementation(statingColumns());
    restoreRowLookups(mock(SubjectService));

    await expect(instance.seed(createMock<EntityManager>())).rejects.toThrow(
      "There is no seeded row named Crown Chakra (Sahasrara).",
    );
  });

  it("loads while the subject service module is still undefined, as when two modules import each other", async () => {
    vi.resetModules();
    vi.doMock("../../../../subject.service", () => ({
      SubjectService: undefined,
    }));

    const { KabbalahService: LoadedKabbalahService } =
      await import("./kabbalah.service");

    expect(LoadedKabbalahService).toBeDefined();

    vi.doUnmock("../../../../subject.service");
    vi.resetModules();
  });
});
