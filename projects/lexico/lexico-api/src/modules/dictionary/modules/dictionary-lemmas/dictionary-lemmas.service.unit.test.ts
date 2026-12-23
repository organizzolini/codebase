import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { Lexeme, type Repository } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";
import { SearchMatchingService } from "../search/modules/search-matching/search-matching.service";

import { DictionaryLemmasService } from "./dictionary-lemmas.service";
import { DictionaryRankingService } from "./modules/dictionary-ranking/dictionary-ranking.service";
import { DictionarySelectionService } from "./modules/dictionary-selection/dictionary-selection.service";

describe(DictionaryLemmasService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryLemmasService, {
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
          provide: DictionaryRankingService,
          useValue: createMock<DictionaryRankingService>(),
        },
        {
          provide: DictionarySelectionService,
          useValue: createMock<DictionarySelectionService>(),
        },
        {
          provide: SearchMatchingService,
          useValue: createMock<SearchMatchingService>(),
        },
        {
          provide: getRepositoryToken(Lexeme),
          useValue: createMock<Repository<Lexeme>>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(DictionaryLemmasService);
  });
});
