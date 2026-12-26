import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { restoreRowLookups } from "../../../../../../../testing/row-lookups";
import { statingColumns } from "../../../../../../../testing/stating-columns";
import { SubjectService } from "../../../../subject.service";

import { ElementService } from "./element.service";

import type { EntityManager } from "typeorm";

const moduleOptions = { mocks: [SubjectService] };

describe(ElementService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ElementService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ElementService);
  });

  it("names the seeded row a seed links to when it is missing", async () => {
    const { instance, mock } = await buildTestingModule(
      ElementService,
      moduleOptions,
    );

    mock(SubjectService).seedLookups.mockResolvedValue(new Map());
    mock(SubjectService).seedSubjects.mockImplementation(statingColumns());
    restoreRowLookups(mock(SubjectService));

    await expect(instance.seed(createMock<EntityManager>())).rejects.toThrow(
      "There is no seeded row named Red.",
    );
  });
});
