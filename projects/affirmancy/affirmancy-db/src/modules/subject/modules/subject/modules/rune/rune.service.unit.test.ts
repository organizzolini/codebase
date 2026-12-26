import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { restoreRowLookups } from "../../../../../../../testing/row-lookups";
import { statingColumns } from "../../../../../../../testing/stating-columns";
import { SubjectService } from "../../../../subject.service";

import { RuneService } from "./rune.service";

import type { EntityManager } from "typeorm";

const moduleOptions = { mocks: [SubjectService] };

describe(RuneService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RuneService, moduleOptions);

    expect(instance).toBeInstanceOf(RuneService);
  });

  it("names the seeded aett a rune links to when it is missing", async () => {
    const { instance, mock } = await buildTestingModule(
      RuneService,
      moduleOptions,
    );

    mock(SubjectService).seedLookups.mockResolvedValue(new Map());
    mock(SubjectService).seedSubjects.mockImplementation(statingColumns());
    restoreRowLookups(mock(SubjectService));

    await expect(instance.seed(createMock<EntityManager>())).rejects.toThrow(
      "There is no seeded row named First: Creation (Frey and Freja).",
    );
  });

  it("loads while the subject service module is still undefined, as when two modules import each other", async () => {
    vi.resetModules();
    vi.doMock("../../../../subject.service", () => ({
      SubjectService: undefined,
    }));

    const { RuneService: LoadedRuneService } = await import("./rune.service");

    expect(LoadedRuneService).toBeDefined();

    vi.doUnmock("../../../../subject.service");
    vi.resetModules();
  });
});
