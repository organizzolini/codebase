import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LibraryAttributesResolver } from "./library-attributes.resolver";
import { LibraryAttributesService } from "./library-attributes.service";

describe(LibraryAttributesResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryAttributesResolver, {
      providers: [
        {
          provide: LibraryAttributesService,
          useValue: createMock<LibraryAttributesService>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(LibraryAttributesResolver);
  });

  it("serves the attributes the service reads", async () => {
    expect.hasAssertions();

    const answer = {
      attributes: [],
      limits: {
        filterNodes: 1,
        groupingFacets: 1,
        selectingAttributes: 1,
        sortingFacets: 1,
      },
      metrics: [],
    };
    const { instance } = await buildTestingModule(LibraryAttributesResolver, {
      providers: [
        {
          provide: LibraryAttributesService,
          useValue: createMock<LibraryAttributesService>({
            findAll: async () => await Promise.resolve(answer),
          }),
        },
      ],
    });

    await expect(instance.libraryAttributes()).resolves.toStrictEqual(answer);
  });
});
