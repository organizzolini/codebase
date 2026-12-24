import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { WiktionaryPage } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { WiktionaryPagesService } from "./wiktionary-pages.service";

// The queries themselves are proved against Postgres in the integration test.
describe(WiktionaryPagesService, () => {
  const page = { word: "amor" };
  const repository = {
    createQueryBuilder: vi.fn<() => never>(),
    findOneBy: vi.fn<() => Promise<typeof page>>().mockResolvedValue(page),
  };
  const providers = [
    { provide: getRepositoryToken(WiktionaryPage), useValue: repository },
  ];

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WiktionaryPagesService, {
      providers,
    });

    expect(instance).toBeInstanceOf(WiktionaryPagesService);
  });

  it("does not look for other capitals when the word is stored as written", async () => {
    const { instance } = await buildTestingModule(WiktionaryPagesService, {
      providers,
    });

    await expect(instance.findPage("amor")).resolves.toBe(page);
    expect(repository.createQueryBuilder).not.toHaveBeenCalled();
  });
});
