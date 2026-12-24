import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { Lexeme, type Repository } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";

import { DictionaryLevelsService } from "./dictionary-levels.service";

const PROVIDERS = [
  {
    provide: DictionaryFilterSqlService,
    useValue: createMock<DictionaryFilterSqlService>(),
  },
  {
    provide: DictionaryRequestsService,
    useValue: createMock<DictionaryRequestsService>(),
  },
  {
    provide: getRepositoryToken(Lexeme),
    useValue: createMock<Repository<Lexeme>>(),
  },
];

describe(DictionaryLevelsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryLevelsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(DictionaryLevelsService);
  });

  it("validates the filter, and reads nothing, when no level is left", async () => {
    const filterSqlService = createMock<DictionaryFilterSqlService>();
    const requestsService = createMock<DictionaryRequestsService>({
      read: () => ({
        chosen: [],
        levels: [],
        pagination: { page: 3, size: 5 },
        path: [],
        sorts: [],
      }),
    });
    const { instance } = await buildTestingModule(DictionaryLevelsService, {
      providers: [
        { provide: DictionaryFilterSqlService, useValue: filterSqlService },
        { provide: DictionaryRequestsService, useValue: requestsService },
        {
          provide: getRepositoryToken(Lexeme),
          useValue: createMock<Repository<Lexeme>>(),
        },
      ],
    });

    await expect(
      instance.level({ pagination: { page: 3, size: 5 } }),
    ).resolves.toStrictEqual({
      headings: [],
      pageInfo: { page: 3, size: 5, total: 0 },
    });
    expect(filterSqlService.check).toHaveBeenCalledWith(undefined);
    expect(filterSqlService.compile).not.toHaveBeenCalled();
    expect(requestsService.matched).not.toHaveBeenCalled();
  });
});
