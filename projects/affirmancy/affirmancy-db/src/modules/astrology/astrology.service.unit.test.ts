import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { statingColumns } from "../../../testing/stating-columns";
import { SubjectService } from "../subject/subject.service";

import { AstrologyService } from "./astrology.service";

import type { EntityManager } from "typeorm";

const moduleOptions = { mocks: [SubjectService] };

describe(AstrologyService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      AstrologyService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(AstrologyService);
  });

  it("names the seeded row a seed links to when it is missing", async () => {
    const { instance, mock } = await buildTestingModule(
      AstrologyService,
      moduleOptions,
    );

    mock(SubjectService).seedLookups.mockResolvedValue(new Map());
    mock(SubjectService).loadSubjects.mockResolvedValue(new Map());
    mock(SubjectService).seedSubjects.mockImplementation(statingColumns());

    await expect(instance.seed(createMock<EntityManager>())).rejects.toThrow(
      "There is no seeded row named Gold.",
    );
  });
});
