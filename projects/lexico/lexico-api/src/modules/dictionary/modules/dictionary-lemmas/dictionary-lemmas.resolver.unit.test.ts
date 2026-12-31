import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DictionaryLemmasResolver } from "./dictionary-lemmas.resolver";
import { DictionaryLemmasService } from "./dictionary-lemmas.service";

describe(DictionaryLemmasResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryLemmasResolver, {
      providers: [
        {
          provide: DictionaryLemmasService,
          useValue: createMock<DictionaryLemmasService>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(DictionaryLemmasResolver);
  });

  it("serves the service's page", async () => {
    const page = { lemmas: [], pageInfo: { page: 1, size: 1, total: 0 } };
    const lemmas = vi
      .fn<DictionaryLemmasService["lemmas"]>()
      .mockResolvedValue(page);
    const { instance } = await buildTestingModule(DictionaryLemmasResolver, {
      providers: [{ provide: DictionaryLemmasService, useValue: { lemmas } }],
    });
    const query = { pagination: { page: 1, size: 1 } };

    await expect(instance.dictionaryLemmas(query)).resolves.toBe(page);
    expect(lemmas).toHaveBeenCalledWith(query);
  });
  it("passes the paths beside the query", async () => {
    const lemmasByPath = vi.fn<DictionaryLemmasService["lemmasByPath"]>();
    const { instance } = await buildTestingModule(DictionaryLemmasResolver, {
      providers: [
        { provide: DictionaryLemmasService, useValue: { lemmasByPath } },
      ],
    });
    const query = { pagination: { page: 1, size: 1 } };
    await instance.dictionaryLemmasByPath(query, [["gender/neuter"]]);

    expect(lemmasByPath).toHaveBeenCalledWith(query, [["gender/neuter"]]);
  });
});
