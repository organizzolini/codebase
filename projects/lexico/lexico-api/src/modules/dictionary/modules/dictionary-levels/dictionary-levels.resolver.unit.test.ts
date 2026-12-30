import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { PaginationInput, QueryInput } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryLevelsResolver } from "./dictionary-levels.resolver";
import { DictionaryLevelsService } from "./dictionary-levels.service";

describe(DictionaryLevelsResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryLevelsResolver, {
      providers: [
        {
          provide: DictionaryLevelsService,
          useValue: createMock<DictionaryLevelsService>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(DictionaryLevelsResolver);
  });

  it("serves the service's page for the query", async () => {
    const page = { headings: [], pageInfo: { page: 1, size: 1, total: 0 } };
    const service = createMock<DictionaryLevelsService>({
      level: vi.fn<DictionaryLevelsService["level"]>().mockResolvedValue(page),
    });
    const { instance } = await buildTestingModule(DictionaryLevelsResolver, {
      providers: [{ provide: DictionaryLevelsService, useValue: service }],
    });
    const query = Object.assign(new QueryInput(), {
      pagination: Object.assign(new PaginationInput(), { page: 1, size: 1 }),
    });

    await expect(instance.dictionaryLevel(query)).resolves.toBe(page);
    expect(service.level).toHaveBeenCalledWith(query);
  });
  it("passes the paths beside the query", async () => {
    const levelByPath = vi.fn<DictionaryLevelsService["levelByPath"]>();
    const { instance } = await buildTestingModule(DictionaryLevelsResolver, {
      providers: [
        { provide: DictionaryLevelsService, useValue: { levelByPath } },
      ],
    });
    const query = { pagination: { page: 1, size: 1 } };
    await instance.dictionaryLevelByPath(query, [["gender/neuter"]]);

    expect(levelByPath).toHaveBeenCalledWith(query, [["gender/neuter"]]);
  });
});
