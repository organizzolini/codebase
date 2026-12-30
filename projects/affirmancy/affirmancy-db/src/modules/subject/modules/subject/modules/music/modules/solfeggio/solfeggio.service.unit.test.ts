import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { statingColumns } from "../../../../../../../../../testing/subject-seeding";
import { SubjectService } from "../../../../../../subject.service";

import { SolfeggioService } from "./solfeggio.service";

import type { EntityManager } from "typeorm";

const moduleOptions = { mocks: [SubjectService] };

describe(SolfeggioService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SolfeggioService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(SolfeggioService);
  });

  it("states every tone column of every seed", async () => {
    const { instance, mock } = await buildTestingModule(
      SolfeggioService,
      moduleOptions,
    );

    mock(SubjectService).seedSubjects.mockImplementation(statingColumns());

    await expect(
      instance.seed(createMock<EntityManager>()),
    ).resolves.toBeUndefined();
    expect(mock(SubjectService).seedSubjects).toHaveBeenCalledTimes(1);
  });
});
