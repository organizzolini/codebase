import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { Author, Text } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../../../testing/mocks";

import { LibraryService } from "./library.service";
import { LibraryQueryService } from "./modules/library-query/library-query.service";
import { LibraryMatchingService } from "./modules/library-texts/modules/library-matching/library-matching.service";

describe(LibraryService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryService, {
      mocks: [LibraryQueryService, LibraryMatchingService],
      providers: [
        {
          provide: getRepositoryToken(Author),
          useValue: createRepositoryMock<Author>(),
        },
        {
          provide: getRepositoryToken(Text),
          useValue: createRepositoryMock<Text>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(LibraryService);
  });
});
