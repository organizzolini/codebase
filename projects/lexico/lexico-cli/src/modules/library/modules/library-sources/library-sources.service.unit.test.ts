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

  it.each([
    [{}, ["B", "a", "c"]],
    [{ start: "a" }, ["a", "c"]],
    [{ end: "a" }, ["B", "a"]],
    [{ end: "a", start: "a" }, ["a"]],
    [{ end: "b", start: "C" }, ["a"]],
    [{ end: "a", start: "c" }, []],
  ])("selects the range %o in byte order", async (range, expected) => {
    const { instance } = await buildTestingModule(
      LibrarySourcesService,
      DEPENDENCIES,
    );

    expect(instance.selectRange(["c", "a", "B"], range)).toStrictEqual(
      expected,
    );
  });
});
