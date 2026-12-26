import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { restoreRowLookups } from "../../../../../../../../../testing/row-lookups";
import { statingColumns } from "../../../../../../../../../testing/stating-columns";
import { SubjectService } from "../../../../../../subject.service";

import { ChakraService } from "./chakra.service";

import type { EntityManager } from "typeorm";

const moduleOptions = { mocks: [SubjectService] };

describe(ChakraService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ChakraService, moduleOptions);

    expect(instance).toBeInstanceOf(ChakraService);
  });

  it("names the seeded row a chakra links to when it is missing", async () => {
    const { instance, mock } = await buildTestingModule(
      ChakraService,
      moduleOptions,
    );

    mock(SubjectService).loadSubjects.mockResolvedValue(new Map());
    mock(SubjectService).seedSubjects.mockImplementation(statingColumns());
    restoreRowLookups(mock(SubjectService));

    await expect(instance.seed(createMock<EntityManager>())).rejects.toThrow(
      "There is no seeded row named Red.",
    );
  });

  it("loads while the subject service module is still undefined, as when two modules import each other", async () => {
    vi.resetModules();
    vi.doMock("../../../../../../subject.service", () => ({
      SubjectService: undefined,
    }));

    const { ChakraService: LoadedChakraService } =
      await import("./chakra.service");

    expect(LoadedChakraService).toBeDefined();

    vi.doUnmock("../../../../../../subject.service");
    vi.resetModules();
  });
});
