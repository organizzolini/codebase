import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { QueryPathsService } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryTextService } from "../dictionary-filtering/modules/dictionary-text/dictionary-text.service";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";
import { SearchMatchingService } from "../search-matching/search-matching.service";

import { DictionaryLemmasService } from "./dictionary-lemmas.service";
import { DictionaryRankingService } from "./modules/dictionary-ranking/dictionary-ranking.service";
import { DictionarySelectionService } from "./modules/dictionary-selection/dictionary-selection.service";

describe(DictionaryLemmasService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryLemmasService, {
      providers: [
        {
          provide: DictionaryTextService,
          useValue: createMock<DictionaryTextService>(),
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
        QueryPathsService,
      ],
    });

    expect(instance).toBeInstanceOf(DictionaryLemmasService);
  });
});
