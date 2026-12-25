import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it } from "vitest";

import { LibrarySource } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { StoredTextService } from "../../../stored-text/stored-text.service";

import { LibrarySourcesService } from "./library-sources.service";

const DEPENDENCIES = {
  mocks: [StoredTextService],
  providers: [{ provide: getRepositoryToken(LibrarySource), useValue: {} }],
};

describe(LibrarySourcesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      LibrarySourcesService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(LibrarySourcesService);
  });
});
