import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { Lexeme, type Repository } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryFilterSqlService } from "../../../dictionary-filter-sql/dictionary-filter-sql.service";
import { DictionaryRequestsService } from "../../../dictionary-requests/dictionary-requests.service";

import { DictionaryRankingService } from "./dictionary-ranking.service";

describe(DictionaryRankingService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryRankingService, {
      providers: [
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
      ],
    });

    expect(instance).toBeInstanceOf(DictionaryRankingService);
  });
});
