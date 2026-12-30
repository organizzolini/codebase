import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createLiteratureMapper } from "../../../../../../../testing/mappers";
import { LiteratureMappingService } from "../../../literature-mapping/literature-mapping.service";
import {
  LibraryGroupField,
  LibrarySortDirection,
  LibrarySortField,
} from "../sort/sort.entities";

import { LIBRARY_DEFAULT_PAGE_SIZE } from "./library-query.constants";
import { LibraryQueryService } from "./library-query.service";

describe(LibraryQueryService, () => {
  let service: LibraryQueryService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(LibraryQueryService, {
      providers: [
        {
          provide: LiteratureMappingService,
          useValue: createLiteratureMapper(),
        },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryQueryService, {
      providers: [
        {
          provide: LiteratureMappingService,
          useValue: createLiteratureMapper(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(LibraryQueryService);
  });

  describe("parseLibraryArguments", () => {
    it("applies the page and page size defaults and treats blank search as none", () => {
      expect.hasAssertions();

      expect(service.parseLibraryArguments({ search: "   " })).toStrictEqual({
        filters: {},
        page: 1,
        pageSize: LIBRARY_DEFAULT_PAGE_SIZE,
        search: null,
        sort: [{ direction: "ASC", field: "AUTHOR_NAME" }],
      });
    });

    it("keeps every sort in order, defaulting each direction and dropping a repeated attribute", () => {
      expect.hasAssertions();

      expect(
        service.parseLibraryArguments({
          sort: [
            {
              direction: LibrarySortDirection.DESC,
              field: LibrarySortField.AUTHOR_ERA,
            },
            { field: LibrarySortField.AUTHOR_START_YEAR },
            {
              direction: LibrarySortDirection.ASC,
              field: LibrarySortField.AUTHOR_ERA,
            },
          ],
        }).sort,
      ).toStrictEqual([
        { direction: "DESC", field: "AUTHOR_ERA" },
        { direction: "ASC", field: "AUTHOR_START_YEAR" },
      ]);
    });

    it("leads the order with each group, ahead of the sorts and in the direction its sort gave", () => {
      expect.hasAssertions();

      expect(
        service.parseLibraryArguments({
          group: [LibraryGroupField.ERA],
          sort: [
            { field: LibrarySortField.AUTHOR_START_YEAR },
            {
              direction: LibrarySortDirection.DESC,
              field: LibrarySortField.AUTHOR_ERA,
            },
          ],
        }).sort,
      ).toStrictEqual([
        { direction: "DESC", field: "AUTHOR_ERA" },
        { direction: "ASC", field: "AUTHOR_START_YEAR" },
      ]);
    });

    it("groups ascending and once, leaving the name tiebreak to the query", () => {
      expect.hasAssertions();

      expect(
        service.parseLibraryArguments({
          group: [LibraryGroupField.ERA, LibraryGroupField.ERA],
        }).sort,
      ).toStrictEqual([{ direction: "ASC", field: "AUTHOR_ERA" }]);
    });

    it("sorts by author name when the sort list is empty", () => {
      expect.hasAssertions();

      expect(service.parseLibraryArguments({ sort: [] }).sort).toStrictEqual([
        { direction: "ASC", field: "AUTHOR_NAME" },
      ]);
    });

    it("trims the search and keeps the page and page size it was given", () => {
      expect.hasAssertions();

      expect(
        service.parseLibraryArguments({
          page: 3,
          pageSize: 10,
          search: "  vergil ",
        }),
      ).toMatchObject({ page: 3, pageSize: 10, search: "vergil" });
    });

    it("rejects a page below one", () => {
      expect.hasAssertions();

      expect(() => service.parseLibraryArguments({ page: 0 })).toThrow(
        "Too small",
      );
    });

    it("rejects a page size above the limit", () => {
      expect.hasAssertions();

      expect(() => service.parseLibraryArguments({ pageSize: 101 })).toThrow(
        "Too big",
      );
    });
  });

  describe("escapeLikePattern", () => {
    it("escapes LIKE wildcards and the escape character itself", () => {
      expect.hasAssertions();

      expect(service.escapeLikePattern(String.raw`50% of_a\b`)).toBe(
        String.raw`50\% of\_a\\b`,
      );
    });
  });
});
