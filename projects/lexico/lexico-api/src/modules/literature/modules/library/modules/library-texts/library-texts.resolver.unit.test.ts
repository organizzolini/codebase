import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LibraryTextsResolver } from "./library-texts.resolver";
import { LibraryTextsService } from "./library-texts.service";

describe(LibraryTextsResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryTextsResolver, {
      providers: [
        {
          provide: LibraryTextsService,
          useValue: createMock<LibraryTextsService>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(LibraryTextsResolver);
  });

  it("serves the service's page", async () => {
    expect.hasAssertions();

    const page = { pageInfo: { page: 1, size: 1, total: 0 }, texts: [] };
    const texts = vi.fn<LibraryTextsService["texts"]>();
    texts.mockResolvedValue(page);
    const { instance } = await buildTestingModule(LibraryTextsResolver, {
      providers: [
        {
          provide: LibraryTextsService,
          useValue: createMock<LibraryTextsService>({ texts }),
        },
      ],
    });
    const query = { pagination: { page: 1, size: 1 } };

    await expect(instance.libraryTexts(query)).resolves.toBe(page);
    expect(texts).toHaveBeenCalledWith(query);
  });

  it("passes the paths beside the query", async () => {
    expect.hasAssertions();

    const textsByPath = vi.fn<LibraryTextsService["textsByPath"]>();
    const { instance } = await buildTestingModule(LibraryTextsResolver, {
      providers: [{ provide: LibraryTextsService, useValue: { textsByPath } }],
    });
    const query = { pagination: { page: 1, size: 1 } };
    await instance.libraryTextsByPath(query, [["author/ovid"]]);

    expect(textsByPath).toHaveBeenCalledWith(query, [["author/ovid"]]);
  });
});
