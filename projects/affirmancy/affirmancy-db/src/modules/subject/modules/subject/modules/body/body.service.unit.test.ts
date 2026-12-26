import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { restoreRowLookups } from "../../../../../../../testing/row-lookups";
import { statingColumns } from "../../../../../../../testing/stating-columns";
import { SubjectService } from "../../../../subject.service";

import { BODY_REGION_SEEDS } from "./body-region.constants";
import { BodyService } from "./body.service";

import type { EntityManager } from "typeorm";

const moduleOptions = { mocks: [SubjectService] };

describe(BodyService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(BodyService, moduleOptions);

    expect(instance).toBeInstanceOf(BodyService);
  });

  it("names the seeded sign a region links to when it is missing", async () => {
    const { instance, mock } = await buildTestingModule(
      BodyService,
      moduleOptions,
    );

    mock(SubjectService).loadSubjects.mockResolvedValue(new Map());
    mock(SubjectService).seedSubjects.mockImplementation(statingColumns());
    restoreRowLookups(mock(SubjectService));

    await expect(instance.seed(createMock<EntityManager>())).rejects.toThrow(
      "There is no seeded row named Aries.",
    );
  });

  it("loads while the subject service module is still undefined, as when two modules import each other", async () => {
    vi.resetModules();
    vi.doMock("../../../../subject.service", () => ({
      SubjectService: undefined,
    }));

    const { BodyService: LoadedBodyService } = await import("./body.service");

    expect(LoadedBodyService).toBeDefined();

    vi.doUnmock("../../../../subject.service");
    vi.resetModules();
  });

  it("seeds one unique sign per region", () => {
    expect(new Set(BODY_REGION_SEEDS.map((seed) => seed.sign)).size).toBe(12);
    expect(BODY_REGION_SEEDS).toHaveLength(12);
  });
});
